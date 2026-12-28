#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyPackage } from './verify-package.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(scriptDir, '..');
const packageDir = path.join(workspaceRoot, 'dist', 'patterns');

const missingRequirements = [];
const approved = process.env.VITRAL_RELEASE_APPROVED === 'true';
const hasToken = Boolean(
  (process.env.NODE_AUTH_TOKEN ?? '').trim() || (process.env.NPM_TOKEN ?? '').trim(),
);

if (!approved) {
  missingRequirements.push('la aprobación explícita VITRAL_RELEASE_APPROVED=true');
}

if (!hasToken) {
  missingRequirements.push('un token npm no vacío en NODE_AUTH_TOKEN o NPM_TOKEN');
}

if (missingRequirements.length > 0) {
  console.error('✖ Publicación bloqueada por la guarda de release:');
  for (const requirement of missingRequirements) {
    console.error(`  - Falta ${requirement}.`);
  }
  console.error('  No se contactó al registro npm.');
  process.exit(1);
}

const verification = verifyPackage(packageDir);

if (!verification.ok) {
  console.error('✖ Verificación previa falló; publicación abortada sin contactar al registro:');
  for (const error of verification.errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log('✔ Verificación previa correcta; ejecutando changeset publish...');

const yarnCommand = process.platform === 'win32' ? 'yarn.cmd' : 'yarn';
const result = spawnSync(yarnCommand, ['changeset', 'publish'], {
  cwd: workspaceRoot,
  stdio: 'inherit',
  env: process.env,
});

if (result.error) {
  console.error(`✖ No se pudo ejecutar changeset publish: ${result.error.message}`);
  process.exit(1);
}

if (result.status !== 0) {
  console.error(`✖ changeset publish terminó con código ${result.status ?? 1}.`);
  process.exit(result.status ?? 1);
}
