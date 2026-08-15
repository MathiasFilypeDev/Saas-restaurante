const waitPort = require('wait-port');
const { exec } = require('child_process');
const util = require('util');

const execAsync = util.promisify(exec);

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

  const opts = { host: 'localhost', port: 5432, timeout: 20000 };
  console.log('Aguardando PostgreSQL na porta 5432...');

  try {
    const open = await waitPort(opts);
    if (!open) {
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
  } catch (err) {
    console.warn('⚠️ Falha ao verificar o banco de dados:', err.message || err);
  }
}

waitForDb();

