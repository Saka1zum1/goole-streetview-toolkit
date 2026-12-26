const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'dist', 'google-streetview-toolkit.user.js');
const HEADER = path.join(SRC, 'userscript-header.js');
const PKG = path.join(ROOT, 'package.json');

const MODULES = [
    'userscript-header.js',
    'config.js',
    'ui/icons.js',
    'state.js',
    'utils.js',
    'history.js',
    'ui/settings.js',
    'ui/history.js',
    'mma.js',
    'pano.js',
    'ui/buttons.js',
    'report.js',
    'minimap/zoom.js',
    'coverage/hooks.js',
    'coverage/bar.js',
    'pegman.js',
    'minimap/measure.js',
    'coverage/style.js',
    'maps-hooks.js',
    'compare/session.js',
    'compare/renderer.js',
    'compare/lifecycle.js',
    'boot.js',
    'ui/styles.js',
];

function readModule(file) {
    const fullPath = path.join(SRC, file);
    if (!fs.existsSync(fullPath)) throw new Error('Missing source file: ' + file);
    return fs.readFileSync(fullPath, 'utf8').replace(/^\uFEFF/, '').trimEnd();
}

function readHeaderVersion() {
    const header = fs.readFileSync(HEADER, 'utf8');
    const match = header.match(/@version\s+(\S+)/);
    if (!match) throw new Error('Missing @version in userscript-header.js');
    return match[1];
}

function syncPackageVersion(version) {
    const pkg = JSON.parse(fs.readFileSync(PKG, 'utf8'));
    if (pkg.version === version) return;
    pkg.version = version;
    fs.writeFileSync(PKG, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
    console.log('Synced package.json version to ' + version);
}

function checkOutput() {
    const result = spawnSync(process.execPath, ['--check', OUT], { encoding: 'utf8' });
    if (result.status !== 0) {
        throw new Error((result.stderr || result.stdout || 'node --check failed').trim());
    }
}

function build() {
    const version = readHeaderVersion();
    syncPackageVersion(version);
    const header = readModule('userscript-header.js').trim();
    const body = MODULES
        .filter((file) => file !== 'userscript-header.js')
        .map((file) => readModule(file))
        .join('\n\n');
    const output = header + '\n\n(function() {\n' + body + '\n})();\n';
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, output, 'utf8');
    checkOutput();
    console.log('Built ' + OUT + ' (' + (output.length / 1024).toFixed(1) + ' KB)');
}

build();

if (process.argv.includes('--watch')) {
    console.log('Watching for changes...');
    fs.watch(SRC, { recursive: true }, () => {
        try { build(); } catch (err) { console.error(err.message); }
    });
}
