const net = require('net');
const { spawn } = require('child_process');

function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => {
      resolve(false);
    });
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port, '0.0.0.0');
  });
}

async function findFreePort(start = 3000, end = 3010) {
  for (let p = start; p <= end; p++) {
    // eslint-disable-next-line no-await-in-loop
    const free = await checkPort(p);
    if (free) return p;
  }
  throw new Error(`No free ports in range ${start}-${end}`);
}

(async () => {
  try {
    const port = await findFreePort(3000, 3010);
    console.log(`Starting Next on port ${port}...`);
    const path = require('path');
    const fs = require('fs');
    const nextLocal = path.resolve(__dirname, '..', 'apps', 'web', 'node_modules', '.bin', process.platform === 'win32' ? 'next.cmd' : 'next');
    let runner = null;
    if (fs.existsSync(nextLocal)) {
      runner = nextLocal;
    } else {
      runner = process.platform === 'win32' ? 'npx.cmd' : 'npx';
    }

    const cmdString = runner === nextLocal ? `"${nextLocal}" dev -p ${port}` : `npx next dev -p ${port}`;
    console.log('Starting command:', cmdString);
    const child = spawn(cmdString, {
      cwd: 'apps/web',
      stdio: 'inherit',
      shell: true,
    });

    child.on('exit', (code, signal) => {
      if (signal) process.kill(process.pid, signal);
      process.exit(code);
    });
  } catch (err) {
    console.error('Failed to find a free port for web:', err);
    process.exit(1);
  }
})();
