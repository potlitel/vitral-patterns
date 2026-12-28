#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(scriptDir, '..');
const defaultPackageDir = path.join(workspaceRoot, 'dist', 'patterns');
const sourceManifestPath = path.join(workspaceRoot, 'projects', 'patterns', 'package.json');

const EXPECTED_NAME = '@vitral/patterns';
const REQUIRED_EXPORTS = ['.', './package.json', './i18n', './ngx-translate', './foundation', './styles.css'];
const REQUIRED_FILES = [
  'package.json',
  'README.md',
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
  'styles.css',
  'index.d.ts',
  'i18n/index.d.ts',
  'ngx-translate/index.d.ts',
  'foundation/index.d.ts',
  'fesm2022/vitral-patterns.mjs',
  'fesm2022/vitral-patterns-foundation.mjs',
  'fesm2022/vitral-patterns-i18n.mjs',
  'fesm2022/vitral-patterns-ngx-translate.mjs',
];
const EXPECTED_ANGULAR_PEERS = ['@angular/common', '@angular/core', '@angular/forms'];
const EXPECTED_UI_PEERS = ['@angular/cdk', '@ng-icons/core', '@ng-icons/lucide', '@spartan-ng/brain'];
const OPTIONAL_PEER = '@ngx-translate/core';
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

const PROHIBITED_RULES = [
  {
    reason: 'story',
    test: (file) => /\.stories\.[^/]+$/.test(file) || /(^|\/)stories\//.test(file),
  },
  {
    reason: 'spec',
    test: (file) => /\.spec\.[^/]+$/.test(file),
  },
  {
    reason: 'fuente TypeScript no publicada',
    test: (file) => /\.ts$/.test(file) && !/\.d\.ts$/.test(file),
  },
  {
    reason: 'fixtures',
    test: (file) => /(^|\/)fixtures(\/|$)/.test(file) || file.includes('@vitral/fixtures'),
  },
  {
    reason: 'showcase',
    test: (file) => /(^|\/)showcase(\/|$)/.test(file),
  },
  {
    reason: 'Storybook interno',
    test: (file) => /(^|\/)\.storybook(\/|$)/.test(file) || /(^|\/)storybook-static(\/|$)/.test(file),
  },
  {
    reason: 'node_modules',
    test: (file) => /(^|\/)node_modules(\/|$)/.test(file),
  },
  {
    reason: 'ruta del workspace',
    test: (file) => /(^|\/)(projects|libs)(\/|$)/.test(file),
  },
  {
    reason: 'archivo interno del workspace',
    test: (file) => /(^|\/)(\.github|openspec|\.yarn|\.angular|dist)(\/|$)/.test(file),
  },
  {
    reason: 'configuración del workspace',
    test: (file) =>
      /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|pnpm-workspace\.yaml|lerna\.json|nx\.json|angular\.json|eslint\.config\.js|tsconfig[^/]*\.json|karma\.conf\.js|tailwind\.config\.js|\.postcssrc\.json|\.yarnrc\.yml|\.editorconfig|\.gitignore|\.npmrc|\.npmignore)$/.test(
        file,
      ),
  },
  {
    reason: 'package.json anidado interno',
    test: (file) => file !== 'package.json' && /(^|\/)package\.json$/.test(file),
  },
];

function isInside(baseDir, targetPath) {
  const relative = path.relative(baseDir, targetPath);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function supportsMajor(range, major) {
  if (typeof range !== 'string' || range.trim() === '') {
    return false;
  }

  return new RegExp(`(^|[^0-9])${major}(?![0-9])`).test(range);
}

function collectExportTargets(value, targets = []) {
  if (typeof value === 'string') {
    targets.push(value);
  } else if (Array.isArray(value)) {
    for (const entry of value) {
      collectExportTargets(entry, targets);
    }
  } else if (value && typeof value === 'object') {
    for (const entry of Object.values(value)) {
      collectExportTargets(entry, targets);
    }
  }

  return targets;
}

function validateExportTargets(exportKey, value, packageDir, errors) {
  const targets = collectExportTargets(value);

  if (targets.length === 0) {
    errors.push(`El export ${exportKey} no declara un destino válido.`);
    return;
  }

  let realPackageDir = null;
  try {
    realPackageDir = fs.realpathSync(packageDir);
  } catch {
    realPackageDir = packageDir;
  }

  for (const target of targets) {
    if (typeof target !== 'string' || !target.startsWith('./')) {
      errors.push(`El destino ${String(target)} del export ${exportKey} debe comenzar con "./".`);
      continue;
    }

    if (target.split('/').includes('..')) {
      errors.push(`El destino ${target} del export ${exportKey} no puede contener "..".`);
      continue;
    }

    const resolvedTarget = path.resolve(packageDir, target);
    if (!isInside(packageDir, resolvedTarget)) {
      errors.push(`El destino ${target} del export ${exportKey} escapa del directorio del paquete.`);
      continue;
    }

    if (!fs.existsSync(resolvedTarget) || !fs.statSync(resolvedTarget).isFile()) {
      errors.push(`El destino ${target} del export ${exportKey} no existe en el paquete.`);
      continue;
    }

    try {
      const realTarget = fs.realpathSync(resolvedTarget);
      if (!isInside(realPackageDir, realTarget)) {
        errors.push(`El destino ${target} del export ${exportKey} escapa del directorio del paquete.`);
      }
    } catch {
      errors.push(`No se pudo resolver el destino ${target} del export ${exportKey}.`);
    }
  }
}

function listTarballFiles(packageDir) {
  const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  let output;

  try {
    output = execFileSync(npmCommand, ['pack', '--dry-run', '--json', packageDir], {
      cwd: workspaceRoot,
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        npm_config_update_notifier: 'false',
        npm_config_audit: 'false',
        npm_config_fund: 'false',
      },
    });
  } catch (error) {
    const stderr = error.stderr ? String(error.stderr).trim() : '';
    throw new Error(`${error.message}${stderr ? `\n${stderr}` : ''}`);
  }

  const start = output.indexOf('[');
  const end = output.lastIndexOf(']');
  const jsonText = start >= 0 && end > start ? output.slice(start, end + 1) : output;
  let parsed;

  try {
    parsed = JSON.parse(jsonText);
  } catch (error) {
    throw new Error(`salida JSON inválida de npm pack: ${error.message}`);
  }

  const packInfo = Array.isArray(parsed) ? parsed[0] : parsed;
  if (!packInfo || !Array.isArray(packInfo.files)) {
    throw new Error('npm pack no devolvió la lista de archivos del tarball.');
  }

  return packInfo.files.map((file) => file.path).sort();
}

function findProhibitedFiles(files) {
  const prohibited = [];

  for (const file of files) {
    const reasons = PROHIBITED_RULES.filter((rule) => rule.test(file)).map((rule) => rule.reason);
    if (reasons.length > 0) {
      prohibited.push({ file, reasons });
    }
  }

  return prohibited;
}

export function verifyPackage(packageDir = defaultPackageDir) {
  const resolvedDir = path.resolve(packageDir);
  const errors = [];
  const info = {
    packageDir: resolvedDir,
    name: null,
    version: null,
    exports: [],
    requiredFiles: REQUIRED_FILES,
    tarballFiles: [],
  };

  if (!fs.existsSync(resolvedDir) || !fs.statSync(resolvedDir).isDirectory()) {
    errors.push(`El directorio del paquete no existe o no es un directorio: ${resolvedDir}.`);
    return { ok: false, errors, info };
  }

  let sourceManifest = null;
  try {
    sourceManifest = JSON.parse(fs.readFileSync(sourceManifestPath, 'utf8'));
  } catch (error) {
    errors.push(`No se pudo leer el manifiesto fuente ${sourceManifestPath}: ${error.message}.`);
  }

  let manifest = null;
  const manifestPath = path.join(resolvedDir, 'package.json');
  if (!fs.existsSync(manifestPath) || !fs.statSync(manifestPath).isFile()) {
    errors.push('Falta package.json en el paquete.');
  } else {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch (error) {
      errors.push(`package.json inválido: ${error.message}.`);
    }
  }

  if (manifest) {
    info.name = manifest.name ?? null;
    info.version = manifest.version ?? null;

    if (manifest.name !== EXPECTED_NAME) {
      errors.push(
        `El campo name debe ser ${EXPECTED_NAME}; se encontró ${manifest.name ?? '(ausente)'}.`,
      );
    }

    if (typeof manifest.version !== 'string' || !SEMVER_RE.test(manifest.version)) {
      errors.push(`El campo version debe ser semver válido; se encontró ${String(manifest.version)}.`);
    } else if (sourceManifest && manifest.version !== sourceManifest.version) {
      errors.push(
        `La versión de ${EXPECTED_NAME} (${manifest.version}) no coincide con projects/patterns/package.json (${sourceManifest.version}).`,
      );
    }

    if (manifest.private === true) {
      errors.push('El paquete no debe declararse private.');
    }

    if (typeof manifest.license !== 'string' || manifest.license.trim() === '') {
      errors.push('Falta el campo license en package.json.');
    } else if (sourceManifest?.license && manifest.license !== sourceManifest.license) {
      errors.push(
        `El campo license (${manifest.license}) no coincide con el manifiesto fuente (${sourceManifest.license}).`,
      );
    }

    if (manifest.sideEffects !== false) {
      errors.push('El campo sideEffects debe ser false.');
    }

    if ('devDependencies' in manifest) {
      errors.push('El manifiesto no debe declarar devDependencies.');
    }

    for (const section of [
      'dependencies',
      'peerDependencies',
      'optionalDependencies',
      'peerDependenciesMeta',
    ]) {
      const entries = manifest[section];
      if (entries && typeof entries === 'object') {
        for (const dependency of Object.keys(entries)) {
          if (dependency === '@vitral/fixtures' || dependency.startsWith('@vitral/')) {
            errors.push(`El manifiesto declara un paquete interno en ${section}: ${dependency}.`);
          }
        }
      }
    }

    const peers =
      manifest.peerDependencies && typeof manifest.peerDependencies === 'object'
        ? manifest.peerDependencies
        : {};

    for (const peer of [...EXPECTED_ANGULAR_PEERS, ...EXPECTED_UI_PEERS]) {
      const range = peers[peer];
      if (typeof range !== 'string' || range.trim() === '') {
        errors.push(`Falta el peer requerido ${peer} en peerDependencies.`);
        continue;
      }

      if (peer.startsWith('@angular/') && !supportsMajor(range, 20)) {
        errors.push(`El peer ${peer} (${range}) debe ser compatible con Angular 20.`);
      }
    }

    if (typeof peers[OPTIONAL_PEER] !== 'string' || peers[OPTIONAL_PEER].trim() === '') {
      errors.push(`Falta el peer opcional ${OPTIONAL_PEER} en peerDependencies.`);
    }

    if (manifest.peerDependenciesMeta?.[OPTIONAL_PEER]?.optional !== true) {
      errors.push(`${OPTIONAL_PEER} debe permanecer como peer opcional en peerDependenciesMeta.`);
    }

    if (
      manifest.dependencies &&
      typeof manifest.dependencies === 'object' &&
      OPTIONAL_PEER in manifest.dependencies
    ) {
      errors.push(`${OPTIONAL_PEER} no debe declararse como dependencia de runtime.`);
    }

    const exportsField = manifest.exports;
    if (!exportsField || typeof exportsField !== 'object' || Array.isArray(exportsField)) {
      errors.push('El manifiesto no declara un objeto exports válido.');
    } else {
      for (const exportKey of REQUIRED_EXPORTS) {
        if (!(exportKey in exportsField)) {
          errors.push(`Falta el export requerido ${exportKey}.`);
        }
      }

      for (const [exportKey, exportValue] of Object.entries(exportsField)) {
        if (exportValue !== null && exportValue !== undefined) {
          validateExportTargets(exportKey, exportValue, resolvedDir, errors);
        } else if (REQUIRED_EXPORTS.includes(exportKey)) {
          errors.push(`El export ${exportKey} no declara un destino válido.`);
        }
      }

      info.exports = REQUIRED_EXPORTS.filter((exportKey) => exportKey in exportsField);
    }
  }

  for (const requiredFile of REQUIRED_FILES) {
    const filePath = path.join(resolvedDir, requiredFile);
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      errors.push(`Falta el archivo requerido: ${requiredFile}.`);
    }
  }

  try {
    const tarballFiles = listTarballFiles(resolvedDir);
    info.tarballFiles = tarballFiles;
    const tarballFileSet = new Set(tarballFiles);

    for (const requiredFile of REQUIRED_FILES) {
      if (!tarballFileSet.has(requiredFile)) {
        errors.push(`El tarball no incluye el archivo requerido: ${requiredFile}.`);
      }
    }

    for (const { file, reasons } of findProhibitedFiles(tarballFiles)) {
      errors.push(`El tarball incluye un archivo prohibido: ${file} (${reasons.join(', ')}).`);
    }
  } catch (error) {
    errors.push(`No se pudo inspeccionar el tarball real: ${error.message}`);
  }

  const dedupedErrors = [...new Set(errors)];
  return { ok: dedupedErrors.length === 0, errors: dedupedErrors, info };
}

function printResult(result) {
  const relativeDir = path.relative(workspaceRoot, result.info.packageDir) || '.';

  if (!result.ok) {
    console.error('✖ Verificación del paquete falló:');
    for (const error of result.errors) {
      console.error(`  - ${error}`);
    }
    return;
  }

  console.log(
    `✔ Paquete verificado: ${result.info.name}@${result.info.version} en ${relativeDir}`,
  );
  console.log(`  Exports verificados: ${result.info.exports.join(', ')}`);
  console.log(`  Archivos requeridos verificados: ${result.info.requiredFiles.length}`);
  console.log(
    `  Tarball verificado con npm pack --dry-run: ${result.info.tarballFiles.length} archivos, sin contenido prohibido`,
  );
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const packageDir = process.argv[2]
    ? path.resolve(process.cwd(), process.argv[2])
    : defaultPackageDir;
  const result = verifyPackage(packageDir);
  printResult(result);

  if (!result.ok) {
    process.exitCode = 1;
  }
}
