const fs = require('node:fs');
const path = require('node:path');
const autoprefixer = require('autoprefixer');
const postcss = require('postcss');
const tailwindcss = require('tailwindcss');

const workspaceRoot = path.resolve(__dirname, '..');
const patternsRoot = path.join(workspaceRoot, 'projects', 'patterns');
const tokensPath = path.join(patternsRoot, 'styles', 'tokens.css');
const libraryCssPath = path.join(patternsRoot, 'styles', 'library.css');
const distRoot = path.join(workspaceRoot, 'dist', 'patterns');
const outputPath = path.join(distRoot, 'styles.css');

function updateManifestExports() {
  const manifestPath = path.join(distRoot, 'package.json');

  if (!fs.existsSync(manifestPath)) {
    return;
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  manifest.exports = {
    ...manifest.exports,
    './styles.css': './styles.css',
  };

  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

async function buildStyles() {
  const source = [
    fs.readFileSync(tokensPath, 'utf8'),
    fs.readFileSync(libraryCssPath, 'utf8'),
  ].join('\n');

  const result = await postcss([
    tailwindcss({ config: path.join(patternsRoot, 'tailwind.config.js') }),
    autoprefixer(),
  ]).process(source, { from: libraryCssPath });

  fs.mkdirSync(distRoot, { recursive: true });
  fs.writeFileSync(outputPath, result.css);
  updateManifestExports();

  console.log(`CSS precompilado escrito en ${path.relative(workspaceRoot, outputPath)}`);
}

buildStyles().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
