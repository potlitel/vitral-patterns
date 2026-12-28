#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(scriptDir, '..');
const patternsDir = path.join(workspaceRoot, 'dist', 'patterns');
const releaseDir = path.join(workspaceRoot, 'dist', 'release');

function fail(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}

if (!fs.existsSync(path.join(patternsDir, 'package.json'))) {
  fail('No existe dist/patterns/package.json; ejecutá yarn build:patterns antes de empaquetar.');
}

fs.rmSync(releaseDir, { recursive: true, force: true });
fs.mkdirSync(releaseDir, { recursive: true });

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

try {
  execFileSync(
    npmCommand,
    ['pack', './dist/patterns', '--pack-destination', 'dist/release'],
    {
      cwd: workspaceRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        npm_config_update_notifier: 'false',
        npm_config_audit: 'false',
        npm_config_fund: 'false',
      },
    },
  );
} catch (error) {
  const stderr = error.stderr ? String(error.stderr).trim() : '';
  fail(`npm pack falló: ${error.message}${stderr ? `\n${stderr}` : ''}`);
}

const tarballs = fs.readdirSync(releaseDir).filter((file) => file.endsWith('.tgz'));

if (tarballs.length !== 1) {
  fail(`Se esperaba un único .tgz en dist/release y se encontraron ${tarballs.length}.`);
}

const tarballName = tarballs[0];
const tarballPath = path.join(releaseDir, tarballName);
const checksum = crypto.createHash('sha256').update(fs.readFileSync(tarballPath)).digest('hex');
const checksumName = `${tarballName}.sha256`;
const checksumPath = path.join(releaseDir, checksumName);

fs.writeFileSync(checksumPath, `${checksum}  ${tarballName}\n`);

const relativeTarball = path.relative(workspaceRoot, tarballPath);
const relativeChecksum = path.relative(workspaceRoot, checksumPath);
const sizeInBytes = fs.statSync(tarballPath).size;

console.log(`✔ Tarball generado: ${relativeTarball} (${sizeInBytes} bytes)`);
console.log(`✔ Checksum SHA-256: ${relativeChecksum}`);
console.log(`  ${checksum}  ${tarballName}`);
