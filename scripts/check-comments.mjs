// Checks every file in _comments/ (run by CI on each pull request).
// A comment is YYYY-MM-DD-github-name.txt with front matter name, github, date and an optional photo id.
import { readdirSync, readFileSync } from 'node:fs';

const errors = [];
const photoIds = new Set([...readFileSync('_data/photos.yml', 'utf8').matchAll(/^- id:\s*(\S+)/gm)].map((m) => m[1]));

for (const f of readdirSync('_comments')) {
  const where = `_comments/${f}`;
  if (!/^\d{4}-\d{2}-\d{2}-[A-Za-z0-9-]+\.txt$/.test(f)) { errors.push(`${where}: name it YYYY-MM-DD-your-github-name.txt`); continue; }
  const text = readFileSync(where, 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) { errors.push(`${where}: start with --- front matter --- then your note`); continue; }
  const fm = Object.fromEntries(m[1].split('\n').filter(Boolean).map((l) => {
    const i = l.indexOf(':');
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')];
  }));
  const allowed = new Set(['name', 'github', 'date', 'photo']);
  for (const k of Object.keys(fm)) if (!allowed.has(k)) errors.push(`${where}: unknown field "${k}"`);
  if (!fm.name || fm.name.length > 80) errors.push(`${where}: name is required (80 characters at most)`);
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(fm.github || '')) errors.push(`${where}: github must be your GitHub user name`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fm.date || '')) errors.push(`${where}: date must be YYYY-MM-DD`);
  if (fm.photo && !photoIds.has(fm.photo)) errors.push(`${where}: photo "${fm.photo}" isn't an id in _data/photos.yml`);
  const body = m[2].trim();
  if (!body) errors.push(`${where}: the note is empty`);
  if (body.length > 2000) errors.push(`${where}: keep the note under 2000 characters`);
  if (/\{[{%]/.test(text)) errors.push(`${where}: {{ and {% aren't allowed`);
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('comments ok');
