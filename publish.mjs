import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execSync } from 'child_process';

const repo = 'joshua5967-ctrl/joshua-gym-quest';
const rootDir = 'C:\\Users\\joshu\\joshua-gym-quest';

const run = (cmd, input) => execSync(cmd, { input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();

function gitBlobSha(buf) {
  const header = Buffer.from(`blob ${buf.length}\0`, 'utf8');
  return crypto.createHash('sha1').update(Buffer.concat([header, buf])).digest('hex');
}

function uploadFile(relPath) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) return;
  const repoPath = relPath.replace(/\\/g, '/');
  const buf = fs.readFileSync(fullPath);
  const localSha = gitBlobSha(buf);
  let remoteSha = '';
  try {
    const info = JSON.parse(run(`gh api repos/${repo}/contents/${repoPath}`));
    remoteSha = info.sha || '';
  } catch {}
  if (remoteSha && remoteSha === localSha) {
    console.log(`UNCHANGED: ${repoPath}`);
    return;
  }
  const payload = { message: `Checkpoint update ${repoPath}`, content: buf.toString('base64'), branch: 'main' };
  if (remoteSha) payload.sha = remoteSha;
  run(`gh api repos/${repo}/contents/${repoPath} -X PUT --input -`, JSON.stringify(payload));
  console.log(`PUBLISHED: ${repoPath}`);
}

const files = [
  'index.html',
  'sw.js',
  'manifest.webmanifest',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'tracker/index.html',
  'tracker/sw.js',
  'tracker/manifest.webmanifest',
  'tracker/icon.svg',
  'tracker/icon-192.png',
  'tracker/icon-512.png',
  'recovery.html',
  'CHECKPOINT.md',
  'publish.mjs'
];

for (const f of files) uploadFile(f);
console.log('GYM_LIVE=https://joshua5967-ctrl.github.io/joshua-gym-quest/');
console.log('TRACKER_LIVE=https://joshua5967-ctrl.github.io/joshua-gym-quest/tracker/');
