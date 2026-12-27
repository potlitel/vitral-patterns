const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const workspaceRoot = path.resolve(__dirname, '..');
const patternsRoot = path.join(workspaceRoot, 'projects', 'patterns');
const ngxTranslateBridgeRoot = path.join(patternsRoot, 'ngx-translate');

function collectTypeScriptFiles(directory) {
  const files = [];

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') {
      continue;
    }

    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectTypeScriptFiles(entryPath));
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      files.push(entryPath);
    }
  }

  return files;
}

function findFilesImportingPackage(packageName, files) {
  const escapedPackageName = packageName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const importPattern = new RegExp(
    `(?:import|export)\\s+(?:[^'"]*?\\s+from\\s+)?['"]${escapedPackageName}['"]|import\\s*\\(\\s*['"]${escapedPackageName}['"]\\s*\\)|require\\s*\\(\\s*['"]${escapedPackageName}['"]\\s*\\)`,
  );

  return files.filter((file) => importPattern.test(fs.readFileSync(file, 'utf8')));
}

function toRelativePath(file) {
  return path.relative(workspaceRoot, file);
}

test('solo el entry point ngx-translate importa @ngx-translate/core', () => {
  const files = collectTypeScriptFiles(patternsRoot).filter(
    (file) => !file.startsWith(`${ngxTranslateBridgeRoot}${path.sep}`),
  );
  const offendingFiles = findFilesImportingPackage('@ngx-translate/core', files).map(
    toRelativePath,
  );

  assert.deepEqual(
    offendingFiles,
    [],
    `@ngx-translate/core solo puede importarse desde projects/patterns/ngx-translate: ${offendingFiles.join(', ')}`,
  );
});

test('ningún archivo de la librería importa @ngx-translate/http-loader', () => {
  const files = collectTypeScriptFiles(patternsRoot);
  const offendingFiles = findFilesImportingPackage('@ngx-translate/http-loader', files).map(
    toRelativePath,
  );

  assert.deepEqual(
    offendingFiles,
    [],
    `@ngx-translate/http-loader no está permitido en la librería: ${offendingFiles.join(', ')}`,
  );
});
