import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const readSource = name => readFile(new URL(name, import.meta.url), 'utf8');
const [html, css, js, unlock] = await Promise.all(
  ['index.html', 'style.css', 'hub.js', 'private-unlock.html'].map(readSource)
);

const stylesheet = html.match(/<link rel="stylesheet" href="style\.css(?:\?[^"]+)?">/)?.[0];
const script = html.match(/<script src="hub\.js(?:\?[^"]+)?" defer><\/script>/)?.[0];
const endBody = '</body>';
if (![stylesheet, script, endBody].every(marker => marker && html.includes(marker))) {
  throw new Error('The hub asset tags changed. Update the private build before publishing.');
}

const bundled = html
  .replace(stylesheet, () => '<style>' + css.replace(/<\/style/gi, '<\\/style') + '</style>')
  .replace(script, '')
  .replace(endBody, () => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>' + endBody);

const previous = process.argv[2];
const previousPage = previous && await readFile(join(previous, 'publish', 'index.html'), 'utf8');
const previousPayload = previousPage && JSON.parse(previousPage.match(/const payload = \((\{[^\n]+\})\);/)[1]);
const password = previous
  ? (await readFile(join(previous, 'team-password.txt'), 'utf8')).trim()
  : randomBytes(24).toString('base64url');
const salt = previousPayload ? Buffer.from(previousPayload.salt, 'base64') : randomBytes(16);
const iv = randomBytes(12);
const iterations = previousPayload ? previousPayload.iterations : 600_000;
const key = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const ciphertext = Buffer.concat([cipher.update(bundled, 'utf8'), cipher.final(), cipher.getAuthTag()]);
const payload = { salt: salt.toString('base64'), iv: iv.toString('base64'),
  ciphertext: ciphertext.toString('base64'), iterations };

const release = await mkdtemp(join(tmpdir(), 'hackathon-hub-'));
const upload = join(release, 'publish');
await mkdir(upload);
await writeFile(join(upload, 'index.html'), unlock.replace('/* ENCRYPTED_PAYLOAD */ null', () => JSON.stringify(payload)));
await writeFile(join(release, 'team-password.txt'), password + '\n', { mode: 0o600 });
console.log('Upload directory:', upload);
console.log('Local password file:', join(release, 'team-password.txt'));
