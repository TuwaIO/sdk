import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const packageRoot = path.resolve(__dirname, '..');
const distStylesDir = path.resolve(packageRoot, 'dist', 'styles');

if (!fs.existsSync(distStylesDir)) {
  fs.mkdirSync(distStylesDir, { recursive: true });
}

function resolvePackageFile(pkgName, ...segments) {
  const possiblePaths = [
    path.resolve(packageRoot, 'node_modules', pkgName, ...segments),
    path.resolve(packageRoot, '..', '..', 'node_modules', pkgName, ...segments),
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) return p;
  }
  console.warn(`[bundle-styles] Warning: file for ${pkgName} not found at paths:`, possiblePaths);
  return null;
}

const coreCssPath = resolvePackageFile('@tuwaio/nova-core', 'dist', 'index.css');
const txCssPath = resolvePackageFile('@tuwaio/nova-transactions', 'dist', 'index.css');
const connectCssPath = resolvePackageFile('@tuwaio/nova-connect', 'dist', 'index.css');
const iconsMotionCssPath = resolvePackageFile('@tuwaio/nova-icons', 'motion.css');

const coreCss = coreCssPath ? fs.readFileSync(coreCssPath, 'utf8') : '';
const txCss = txCssPath ? fs.readFileSync(txCssPath, 'utf8') : '';
const connectCss = connectCssPath ? fs.readFileSync(connectCssPath, 'utf8') : '';

fs.writeFileSync(path.resolve(distStylesDir, 'nova-core.css'), coreCss);
fs.writeFileSync(path.resolve(distStylesDir, 'nova-transactions.css'), txCss);
fs.writeFileSync(path.resolve(distStylesDir, 'nova-connect.css'), connectCss);

// Copy the standalone motion stylesheet of `@tuwaio/nova-icons` so consumers can import `@tuwaio/sdk/nova-icons/motion.css`
// without loading the rest of Nova Core styles.
const distIconsDir = path.resolve(packageRoot, 'dist', 'nova-icons');
if (!fs.existsSync(distIconsDir)) {
  fs.mkdirSync(distIconsDir, { recursive: true });
}
if (iconsMotionCssPath) {
  fs.copyFileSync(iconsMotionCssPath, path.resolve(distIconsDir, 'motion.css'));
}

const allCss = [
  '/* TUWA Nova Core Styles */',
  coreCss,
  '/* TUWA Nova Transactions Styles */',
  txCss,
  '/* TUWA Nova Connect Styles */',
  connectCss,
].join('\n\n');

fs.writeFileSync(path.resolve(distStylesDir, 'all.css'), allCss);

// The stylesheet of Nova Core names its fonts relative to itself (`url(./fonts/...)`), so its copies need them next to
// them: a bundler fails the build of the app on a url() it cannot resolve.
if (coreCssPath) {
  fs.cpSync(path.join(path.dirname(coreCssPath), 'fonts'), path.join(distStylesDir, 'fonts'), { recursive: true });
}

console.log(' Successfully bundled CSS files into dist/styles/');
