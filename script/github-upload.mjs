import { readFileSync, readdirSync, statSync } from 'fs';
import { join, relative } from 'path';

const TOKEN = process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
const REPO = 'Maicou/PropertyMonitorExample';
const BASE = '/home/runner/workspace';
const EXCLUDE_DIRS = new Set(['node_modules', '.git', '.cache', '.local', 'dist', 'script']);
const EXCLUDE_FILES = new Set(['package-lock.json']);

function getAllFiles(dir) {
  const results = [];
  for (const item of readdirSync(dir)) {
    if (EXCLUDE_DIRS.has(item) || EXCLUDE_FILES.has(item)) continue;
    const fullPath = join(dir, item);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      results.push(...getAllFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

async function uploadFile(filepath) {
  const relpath = relative(BASE, filepath);
  let content;
  try {
    content = readFileSync(filepath).toString('base64');
  } catch (e) {
    return { path: relpath, status: 'skip', error: e.message };
  }

  const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${relpath}`, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: `Add ${relpath}`,
      content,
    }),
  });

  const json = await res.json();
  if (json.content) {
    return { path: relpath, status: 'ok' };
  } else {
    return { path: relpath, status: 'error', error: json.message };
  }
}

const files = getAllFiles(BASE);
console.log(`Uploading ${files.length} files...`);

let ok = 0, errors = 0;
for (const f of files) {
  const result = await uploadFile(f);
  if (result.status === 'ok') {
    ok++;
    process.stdout.write(`✓ ${result.path}\n`);
  } else {
    errors++;
    process.stdout.write(`✗ ${result.path}: ${result.error}\n`);
  }
}

console.log(`\nFertig: ${ok} hochgeladen, ${errors} Fehler`);
