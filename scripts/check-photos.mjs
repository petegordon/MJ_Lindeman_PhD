// Checks _data/photos.yml against images/ (run by CI on each pull request).
// Every photo needs images/<file> and images/thumbs/<file> with exactly that name (GitHub Pages is
// case-sensitive), a format every browser shows, and no GPS location in the file.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const errors = [];
const entries = readFileSync('_data/photos.yml', 'utf8').replace(/\r\n/g, '\n').split(/^- /m).slice(1);
const ids = new Set();

// True if a JPEG carries an EXIF GPS block (tag 0x8825 in IFD0).
function hasGps(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return false;
  let i = 2;
  while (i + 4 < buf.length && buf[i] === 0xff) {
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker === 0xe1 && buf.toString('latin1', i + 4, i + 10) === 'Exif\0\0') {
      const t = i + 10;
      const le = buf.toString('latin1', t, t + 2) === 'II';
      const u16 = (o) => (le ? buf.readUInt16LE(o) : buf.readUInt16BE(o));
      const u32 = (o) => (le ? buf.readUInt32LE(o) : buf.readUInt32BE(o));
      const ifd = t + u32(t + 4);
      const n = u16(ifd);
      for (let k = 0; k < n; k++) if (u16(ifd + 2 + k * 12) === 0x8825) return true;
    }
    if (marker === 0xda) break;
    i += 2 + len;
  }
  return false;
}

for (const e of entries) {
  const id = e.match(/^id:\s*(\S+)/m)?.[1];
  const file = e.match(/^\s*file:\s*(\S+)/m)?.[1];
  const where = `_data/photos.yml (${id || 'entry without id'})`;
  if (!id || !file) { errors.push(`${where}: needs id and file`); continue; }
  if (ids.has(id)) errors.push(`${where}: id used twice`);
  ids.add(id);
  if (!/^[a-z0-9-]+\.(jpg|png|webp)$/.test(file)) {
    errors.push(`${where}: file "${file}" must be lowercase letters, numbers and dashes ending in .jpg, .png or .webp (HEIC doesn't show in most browsers: export as JPG)`);
    continue;
  }
  for (const dir of ['images', 'images/thumbs']) {
    if (!readdirSync(dir).includes(file)) {
      const near = readdirSync(dir).find((f) => f.toLowerCase().split('.')[0] === file.split('.')[0]);
      errors.push(`${where}: ${dir}/${file} is missing${near ? ` (found ${near}: names must match exactly)` : ''}`);
      continue;
    }
    if (file.endsWith('.jpg') && hasGps(readFileSync(`${dir}/${file}`))) {
      errors.push(`${dir}/${file}: contains GPS location. Remove location data before adding it`);
    }
  }
  if (!/^\s*alt:\s*\S/m.test(e)) errors.push(`${where}: add alt text describing the photo`);
}

for (const f of readdirSync('images')) {
  if (f === 'thumbs') continue;
  if (!/\.(jpg|png|webp)$/.test(f)) errors.push(`images/${f}: not a .jpg, .png or .webp file`);
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`photos ok (${ids.size})`);
