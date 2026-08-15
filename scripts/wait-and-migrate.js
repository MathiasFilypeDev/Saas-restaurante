const { exec } = require('child_process');
const net = require('net');
const util = require('util');

const execAsync = util.promisify(exec);

function isPortOpen(host, port, timeout = 5000) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const start = Date.now();

    const tryConnect = () => {
      if (Date.now() - start > timeout) {
        socket.destroy();
        resolve(false);
        return;
      }

      socket.connect(port, host, () => {
        socket.destroy();
        resolve(true);
      });
    };

    socket.on('error', () => {
      socket.destroy();
      setTimeout(tryConnect, 1000);
    });

    tryConnect();
  });
}

function isDockerAvailable() {
  return new Promise((resolve) => {
    exec('docker --version', (error) => resolve(!error));
  });
}

async function waitForDb() {
  if (process.env.SKIP_MIGRATE === '1') {
    console.log('SKIP_MIGRATE=1 set — skipping Prisma generate/migrate.');
    return;
  }

  const dockerAvailable = await isDockerAvailable();
  if (!dockerAvailable) {
    console.warn('⚠️ Docker CLI não encontrado no ambiente. Pulando migração automática. Se o PostgreSQL não estiver rodando localmente, a API funcionará em modo com banco indisponível.');
    return;
  }

  console.log('Aguardando PostgreSQL na porta 5432...');
  const dbReady = await isPortOpen('localhost', 5432, 30000);

  if (!dbReady) {
    console.warn('⚠️ PostgreSQL não respondeu dentro do timeout. Ignorando migrações automáticas até o banco ficar disponível.');
    return;
  }

  console.log('✅ Banco ativo — gerando Prisma Client e sincronizando o schema...');

  try {
    const genResult = await execAsync('npm --prefix apps/api run prisma:generate');
    if (genResult.stdout) console.log(genResult.stdout);
  } catch (genErr) {
    console.error('⚠️ Erro ao gerar Prisma Client:', genErr.message || genErr);
  }

  try {
    const migResult = await execAsync('npm --prefix apps/api run prisma:push');
    if (migResult.stdout) console.log(migResult.stdout);
  } catch (migErr) {
    console.warn('⚠️ Não foi possível sincronizar o schema do Prisma com o banco:', migErr.message || migErr);
  }
}

waitForDb();

