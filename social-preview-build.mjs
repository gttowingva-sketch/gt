import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';

// Preserve the complete live-site build, then update sharing metadata only.
await import('./automotive-network-build.mjs');

const imagePath = 'assets/mr-wheels-share-v1.png';
const imageUrl = `https://www.mr-wheels.com/${imagePath}`;
const image = await fs.readFile('social-preview/mr-wheels-share-v1.png');
const approvedImageSha256 = '99c9e51e743c35cb23cd4e28f93437f9799534e932a903090d9544356bc690ac';
if (createHash('sha256').update(image).digest('hex') !== approvedImageSha256) {
  throw Error('The social preview does not match the approved image.');
}
if (image.readUInt32BE(16) !== 1200 || image.readUInt32BE(20) !== 630) {
  throw Error('The social preview must be 1200 by 630 pixels.');
}

const before = await fs.readFile('dist/index.html', 'utf8');
const head = before.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0];
if (!head) throw Error('The built page has no head element.');

const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*(["'])(.*?)\\1`, 'i'))?.[2];
const originalMeta = new Map();
for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
  const key = attribute(tag, 'property') ?? attribute(tag, 'name');
  if (key) originalMeta.set(key.toLowerCase(), attribute(tag, 'content'));
}
const title = originalMeta.get('og:title');
const description = originalMeta.get('og:description');
if (!title || !description) throw Error('The existing sharing title or description is missing.');

const alt = 'MR.WHEELS — More than parts. Automotive | Federal & Defense Supply.';
const escapeAttribute = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
// Existing title and description are already escaped in the source markup.
const metadata = [
  ['property', 'og:site_name', 'MR.WHEELS'],
  ['property', 'og:image', imageUrl],
  ['property', 'og:image:secure_url', imageUrl],
  ['property', 'og:image:type', 'image/png'],
  ['property', 'og:image:width', '1200'],
  ['property', 'og:image:height', '630'],
  ['property', 'og:image:alt', escapeAttribute(alt)],
  ['name', 'twitter:card', 'summary_large_image'],
  ['name', 'twitter:title', title],
  ['name', 'twitter:description', description],
  ['name', 'twitter:image', imageUrl],
  ['name', 'twitter:image:alt', escapeAttribute(alt)]
];
const replacedKeys = new Set(metadata.map(([, key]) => key));
const cleanedHead = head.replace(/<meta\b[^>]*>/gi, tag => {
  const key = attribute(tag, 'property') ?? attribute(tag, 'name');
  return replacedKeys.has(key?.toLowerCase()) ? '' : tag;
});
const tags = metadata.map(([attributeName, key, content]) => `<meta ${attributeName}="${key}" content="${content}"/>`).join('\n');
const updatedHead = cleanedHead.replace(/(<head\b[^>]*>\s*<meta\b[^>]*charset[^>]*>)/i, `$1\n${tags}`);
if (updatedHead === cleanedHead) throw Error('The charset metadata insertion point is missing.');
// Keep the approved social card; supply independent metadata for organic search.
const searchTitle = 'MR.WHEELS | Federal & Defense Supply • Fleet Services';
const searchDescription = 'Parts and equipment for government, defense and industrial operations. Dependable automotive and fleet services, built around your needs.';
const iconPath = '/favicon-target.png';
function replaceOne(input, pattern, replacement) {
  if (Array.from(input.matchAll(pattern)).length !== 1) throw Error('Missing or duplicate search metadata: ' + pattern);
  return input.replace(pattern, replacement);
}
let finalHead = replaceOne(updatedHead, /<title\b[^>]*>[\s\S]*?<\/title>/gi, '<title>' + escapeAttribute(searchTitle) + '</title>');
finalHead = replaceOne(finalHead, /<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/gi, '<meta name="description" content="' + escapeAttribute(searchDescription) + '"/>');
finalHead = replaceOne(finalHead, /<link\b(?=[^>]*\brel=["']icon["'])[^>]*>/gi, '<link rel="icon" type="image/png" sizes="192x192" href="' + iconPath + '"/>');
const after = before.replace(head, () => finalHead);

await fs.mkdir('dist/assets', {recursive: true});
await fs.writeFile(`dist/${imagePath}`, image);
await fs.copyFile('favicon-target.png', 'dist' + iconPath);
await fs.writeFile('dist/index.html', after);
console.log('SOCIAL_PREVIEW_OK: approved 1200x630 PNG; Open Graph and Twitter metadata; existing page preserved.');

// Public IndexNow ownership file for search engine change notifications.
const indexNowKey = '63a0c9e77df8b72c4d55f473f5ed5a09';
await fs.writeFile('dist/' + indexNowKey + '.txt', indexNowKey);
