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
// The Search Console URL-prefix property relies on this public homepage tag.
const googleSiteVerification = '<meta name="google-site-verification" content="uwgDygNq1sSjnMSlAgxC99OaCKFbDJhut7KeQrHcszg" />';
const tags = googleSiteVerification + '\n' + metadata.map(([attributeName, key, content]) => `<meta ${attributeName}="${key}" content="${content}"/>`).join('\n');
const updatedHead = cleanedHead.replace(/(<head\b[^>]*>\s*<meta\b[^>]*charset[^>]*>)/i, `$1\n${tags}`);
if (updatedHead === cleanedHead) throw Error('The charset metadata insertion point is missing.');
// The canonical page already carries its government-first title and description.
const iconPath = '/favicon-target.png';
function replaceOne(input, pattern, replacement) {
  if (Array.from(input.matchAll(pattern)).length !== 1) throw Error('Missing or duplicate search metadata: ' + pattern);
  return input.replace(pattern, replacement);
}
const finalHead = replaceOne(updatedHead, /<link\b(?=[^>]*\brel=["']icon["'])[^>]*>/gi, '<link rel="icon" type="image/png" sizes="192x192" href="' + iconPath + '"/>');
const after = before.replace(head, () => finalHead);

await fs.mkdir('dist/assets', {recursive: true});
await fs.writeFile(`dist/${imagePath}`, image);
await fs.copyFile('favicon-target.png', 'dist' + iconPath);
await fs.writeFile('dist/index.html', after);
console.log('SOCIAL_PREVIEW_OK: approved 1200x630 PNG; Open Graph and Twitter metadata; existing page preserved.');

// Public IndexNow ownership file for search engine change notifications.
const indexNowKey = '63a0c9e77df8b72c4d55f473f5ed5a09';
await fs.writeFile('dist/' + indexNowKey + '.txt', indexNowKey);

// Build the buyer profile from the same wordmark and organization record as the home page.
const supplierUrl = 'https://www.mr-wheels.com/federal-supply';
const supplierTemplate = await fs.readFile('federal-supply.html', 'utf8');
const homeSchema = JSON.parse(after.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const company = homeSchema['@graph'].find(node => node['@type'] === 'Organization');
const website = homeSchema['@graph'].find(node => node['@type'] === 'WebSite');
const brand = after.match(/<a aria-label="MR.WHEELS home"[^>]*>[\s\S]*?<\/a>/)[0]
  .replace('href="#main-content"', 'href="/"').replace('src="assets/', 'src="/assets/');
const supplierSchema = {
  '@context': 'https://schema.org',
  '@graph': [company, website, {
    '@type': 'AboutPage', '@id': supplierUrl + '#webpage', url: supplierUrl,
    name: 'MR.WHEELS LLC | Federal Supplier Profile', inLanguage: 'en-US',
    isPartOf: {'@id': website['@id']}, mainEntity: {'@id': company['@id']}
  }]
};
const supplierPage = supplierTemplate.replace('<!-- brand-link -->', brand)
  .replace('<!-- supplier-data -->', '<script type="application/ld+json">' + JSON.stringify(supplierSchema) + '</script>');
for (const value of [company.naics, ...company.identifier.map(item => item.value)]) {
  if (!supplierTemplate.includes('>' + value + '<')) throw Error('Supplier ID mismatch: ' + value);
}
if (!supplierPage.includes('href="' + supplierUrl + '"') || !after.includes('href="/federal-supply"')) {
  throw Error('Check the canonical URL and inbound link for the supplier page.');
}
await fs.mkdir('dist/federal-supply', {recursive: true});
await fs.writeFile('dist/federal-supply/index.html', supplierPage);
const sitemap = await fs.readFile('dist/sitemap.xml', 'utf8');
const updatedSitemap = replaceOne(sitemap, /<\/urlset>/g, '<url><loc>' + supplierUrl + '</loc></url></urlset>');
await fs.writeFile('dist/sitemap.xml', updatedSitemap);
