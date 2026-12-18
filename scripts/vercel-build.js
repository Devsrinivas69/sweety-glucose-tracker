import { spawnSync } from 'node:child_process';

if (!process.env.DATABASE_URL) {
  console.error('Vercel deployment is missing DATABASE_URL. Connect the Neon database to this project for Production and Preview.');
  process.exit(1);
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Vercel deployment is missing a JWT_SECRET of at least 32 characters. Add it to this project for Production and Preview.');
  process.exit(1);
}

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const commands = [
  ['run', 'db:migrate', '--workspace', 'server'],
  ['run', 'db:seed', '--workspace', 'server'],
  ['run', 'build', '--workspace', 'client']
];

for (const args of commands) {
  console.log(`\n> ${npm} ${args.join(' ')}`);
  const result = spawnSync(npm, args, { stdio: 'inherit', env: process.env });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}
