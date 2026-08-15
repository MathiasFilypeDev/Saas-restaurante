const { spawn, exec } = require('child_process');
const net = require('net');

const portsToFree = [3002, 3003, 5432];

function isPortTaken(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
    socket.connect(port, '127.0.0.1');
  });
}

function killPort(port) {
  return new Promise((resolve) => {
    const powershell = `Get-NetTCPConnection -LocalPort ${port} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }`;
    const child = spawn('powershell.exe', ['-NoProfile', '-Command', powershell], { stdio: 'ignore' });
    child.on('exit', () => resolve());
  });
}

function isDockerAvailable() {
  return new Promise((resolve) => {
    exec('docker --version', (error) => resolve(!error));
  });
}

async function freePorts() {
  for (const port of portsToFree) {
    const taken = await isPortTaken(port);
    if (taken) {
      console.log(`Liberando porta em uso: ${port}`);
      await killPort(port);
    }
  }
}

function runCommand(command, args, name) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      shell: true,
      stdio: 'inherit',
      env: process.env,
      cwd: process.cwd(),
    });

    child.on('error', (error) => {
      console.error(`Erro ao iniciar ${name}:`, error.message);
      reject(error);
    });

    child.on('exit', (code) => {
      if (code !== 0) {
        console.error(`${name} saiu com código ${code}`);
        reject(new Error(`${name} exited with code ${code}`));
      } else {
        resolve();
      }
    });
  });
}

async function main() {
  await freePorts();

  const dockerReady = await isDockerAvailable();

  if (dockerReady) {
    console.log('Iniciando banco com Docker...');
    try {
      await runCommand('docker', ['compose', 'up', '-d', 'db'], 'docker-db');
    } catch (error) {
      console.warn('Docker falhou ao subir o banco; seguindo sem o container.');
    }
  } else {
    console.warn('Docker não está instalado ou não está disponível neste ambiente. Pulando início automático do banco.');
  }

  console.log('Aguardando o banco e sincronizando Prisma...');
  try {
    await runCommand('node', ['scripts/wait-and-migrate.js'], 'wait-and-migrate');
  } catch (error) {
    console.warn('Migração automática falhou; a API pode subir sem banco disponível.');
  }

  console.log('Iniciando backend e frontend...');

  const api = spawn('npm', ['run', 'dev:api'], { shell: true, stdio: 'inherit' });
  const web = spawn('npm', ['run', 'dev:web'], { shell: true, stdio: 'inherit' });

  const shutdown = () => {
    api.kill('SIGINT');
    web.kill('SIGINT');
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  api.on('exit', (code) => {
    if (code !== 0) {
      console.error('API saiu com erro.');
      web.kill('SIGINT');
      process.exit(code || 1);
    }
  });

  web.on('exit', (code) => {
    if (code !== 0) {
      console.error('Frontend saiu com erro.');
      api.kill('SIGINT');
      process.exit(code || 1);
    }
  });

  console.log('Frontend em http://localhost:3002');
  console.log('Swagger em http://localhost:3003/docs');
}

main().catch((error) => {
  console.error('Falha ao iniciar o ambiente:', error);
  process.exit(1);
});
