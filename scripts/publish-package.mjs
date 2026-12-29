#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyPackage } from './verify-package.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(scriptDir, '..');
const packageDir = path.join(workspaceRoot, 'dist', 'patterns');
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const gitCommand = 'git';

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

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'));
} catch (error) {
  console.error(`✖ No se pudo leer el manifiesto publicado: ${error.message}`);
  process.exit(1);
}

const packageName = manifest.name;
const packageVersion = manifest.version;
const tagName = `${packageName}@${packageVersion}`;

console.log(
  `✔ Verificación previa correcta; publicando ${packageName}@${packageVersion} desde dist/patterns con npm publish...`,
);

const publishResult = spawnSync(
  npmCommand,
  ['publish', packageDir, '--access', 'public', '--ignore-scripts'],
  {
    cwd: workspaceRoot,
    stdio: 'inherit',
    env: {
      ...process.env,
      npm_config_update_notifier: 'false',
      npm_config_audit: 'false',
      npm_config_fund: 'false',
    },
  },
);

if (publishResult.error) {
  console.error(`✖ No se pudo ejecutar npm publish: ${publishResult.error.message}`);
  process.exit(1);
}

if (publishResult.status !== 0) {
  console.error(
    `✖ npm publish terminó con código ${publishResult.status ?? 1}; no se creó el tag ${tagName}.`,
  );
  process.exit(publishResult.status ?? 1);
}

console.log(`✔ ${packageName}@${packageVersion} publicado en npm.`);

const existingTag = spawnSync(
  gitCommand,
  ['rev-parse', '-q', '--verify', `refs/tags/${tagName}`],
  {
    cwd: workspaceRoot,
    stdio: 'ignore',
  },
);

if (existingTag.status === 0) {
  console.log(`ℹ El tag ${tagName} ya existía localmente; no se recreó.`);
} else {
  const tagResult = spawnSync(gitCommand, ['tag', '-a', tagName, '-m', tagName], {
    cwd: workspaceRoot,
    stdio: 'inherit',
  });

  if (tagResult.error || tagResult.status !== 0) {
    console.error(
      `✖ ${packageName}@${packageVersion} se publicó en npm pero no se pudo crear el tag ${tagName}.`,
    );
    console.error(
      '  No reintentes npm publish para esta versión; creá y empujá el tag manualmente.',
    );
    process.exit(tagResult.status ?? 1);
  }

  console.log(`✔ Tag anotado creado: ${tagName}`);
}

console.log(`  El workflow de release debe empujar el tag: git push origin refs/tags/${tagName}`);
