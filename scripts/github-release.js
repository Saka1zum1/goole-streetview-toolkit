/**
 * Publish a GitHub release and upload the userscript asset (proxy-aware).
 * Usage: node scripts/github-release.js [tag] [assetPath] [notesMarkdownPath]
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO = 'Saka1zum1/goole-streetview-toolkit';
const PROXY = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || 'http://127.0.0.1:7890';

function getGitHubToken() {
    const out = spawnSync('git', ['credential', 'fill'], {
        input: 'protocol=https\nhost=github.com\n\n',
        encoding: 'utf8',
    });
    if (out.status !== 0) {
        throw new Error((out.stderr || 'git credential fill failed').trim());
    }
    const line = out.stdout.split(/\r?\n/).find((l) => l.startsWith('password='));
    if (!line) throw new Error('No GitHub token from git credential');
    return line.slice('password='.length);
}

function curlJson(method, url, token, jsonBody) {
    const args = [
        '-fsSL',
        '-x', PROXY,
        '-X', method,
        '-H', 'Accept: application/vnd.github+json',
        '-H', 'X-GitHub-Api-Version: 2022-11-28',
        '-H', `Authorization: Bearer ${token}`,
        url,
    ];
    const tmp = jsonBody == null ? null : path.join(__dirname, '.release-body.json');
    try {
        if (jsonBody != null) {
            fs.writeFileSync(tmp, JSON.stringify(jsonBody));
            args.push('-H', 'Content-Type: application/json', '--data-binary', `@${tmp}`);
        }
        const out = spawnSync('curl', args, { encoding: 'utf8' });
        if (out.status !== 0) {
            throw new Error((out.stderr || out.stdout || 'curl failed').trim());
        }
        const text = (out.stdout || '').trim();
        return text ? JSON.parse(text) : null;
    } finally {
        if (tmp && fs.existsSync(tmp)) fs.unlinkSync(tmp);
    }
}

function curlUpload(uploadUrl, token, filePath) {
    const name = path.basename(filePath);
    const url = uploadUrl.replace(/\{.*$/, `?name=${encodeURIComponent(name)}`);
    const out = spawnSync('curl', [
        '-fsSL',
        '-x', PROXY,
        '-X', 'POST',
        '-H', 'Accept: application/vnd.github+json',
        '-H', `Authorization: Bearer ${token}`,
        '-H', 'Content-Type: application/javascript',
        '--data-binary', `@${filePath}`,
        url,
    ], { encoding: 'utf8' });
    if (out.status !== 0) {
        throw new Error((out.stderr || out.stdout || 'upload failed').trim());
    }
    return out.stdout ? JSON.parse(out.stdout) : null;
}

function main() {
    const tag = process.argv[2] || 'v3.0.4.1';
    const assetPath = process.argv[3] || path.join(__dirname, '..', 'dist', 'google-streetview-toolkit.user.js');
    const notesPath = process.argv[4] || path.join(__dirname, '..', 'RELEASE_NOTES.md');
    if (!fs.existsSync(assetPath)) throw new Error('Missing asset: ' + assetPath);
    const body = fs.existsSync(notesPath)
        ? fs.readFileSync(notesPath, 'utf8').trimEnd()
        : `Release ${tag}`;
    const token = getGitHubToken();
    let release = null;
    try {
        release = curlJson('GET', `https://api.github.com/repos/${REPO}/releases/tags/${encodeURIComponent(tag)}`, token);
    } catch (e) {
        release = null;
    }
    if (!release) {
        release = curlJson('POST', `https://api.github.com/repos/${REPO}/releases`, token, {
            tag_name: tag,
            name: tag,
            body,
            draft: false,
            prerelease: false,
        });
    } else {
        release = curlJson('PATCH', `https://api.github.com/repos/${REPO}/releases/${release.id}`, token, { body });
    }
    const assetName = path.basename(assetPath);
    for (const asset of release.assets || []) {
        if (asset.name === assetName) {
            curlJson('DELETE', `https://api.github.com/repos/${REPO}/releases/assets/${asset.id}`, token);
        }
    }
    curlUpload(release.upload_url, token, assetPath);
    console.log(release.html_url || `https://github.com/${REPO}/releases/tag/${tag}`);
}

main();