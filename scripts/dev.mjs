// Runs the API and the website together for local development.
// Usage: npm run dev   (stop with Ctrl+C)
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const isWindows = process.platform === 'win32';

const children = [
  spawn('npm', ['run', 'dev', '--prefix', 'server'], { cwd: root, stdio: 'inherit', shell: true }),
  spawn('npm', ['run', 'dev', '--prefix', 'client'], { cwd: root, stdio: 'inherit', shell: true }),
];

let shuttingDown = false;

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (child.exitCode !== null) continue;
    if (isWindows) {
      // Shell wrappers need a tree kill on Windows.
      spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore', shell: true });
    } else {
      child.kill('SIGTERM');
    }
  }

  setTimeout(() => process.exit(0), 300);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// If either app exits unexpectedly, stop the other one too.
children.forEach((child) => child.on('exit', (code) => {
  if (code !== 0 && !shuttingDown) shutdown();
}));
