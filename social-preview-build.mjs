import {guides, renderGuide} from './buyer-guides.mjs';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';

// Build the home page first so all pages use the same identity and assets.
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

// Reuse the smooth wordmark curves from the approved December 31 business card.
// Keep the existing compass, HTML tagline, and 385:36 image box on every page.
const wordmarkName = 'mr-wheels-wordmark-smooth-v1.svg';
const previousWordmark = 'assets/embedded-51365051e60843.svg';
const homeWithOriginalWordmark = await fs.readFile('dist/index.html', 'utf8');
if (homeWithOriginalWordmark.split(previousWordmark).length - 1 !== 2) {
  throw Error('Expected one header wordmark and one footer wordmark.');
}
await fs.copyFile(`revision-assets/${wordmarkName}`, `dist/assets/${wordmarkName}`);
const before = homeWithOriginalWordmark.replaceAll(previousWordmark, `assets/${wordmarkName}`);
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
const profile = {
  slug: 'federal-supply',
  name: 'Federal supplier profile',
  title: 'Federal Supplier Profile | MR.WHEELS | CAGE 24AQ8',
  description: 'Find MR.WHEELS on SAM.gov and SBA Small Business Search. Check CAGE 24AQ8, UEI QJ8LNNFVM586 and NAICS 423120, then request a parts quote.'
};
const pages = [profile, ...guides];
const urls = [website.url];
const orgRef = {'@id': company['@id']};
const websiteRef = {'@id': website['@id']};
const home = {name: 'Home', url: website.url};
for (const value of [company.naics, ...company.identifier.map(item => item.value)]) {
  if (!supplierTemplate.includes('>' + value + '<')) throw Error('Supplier ID mismatch: ' + value);
}
for (const page of pages) {
  const url = new URL(page.slug, website.url).href;
  if (!after.includes('href="/' + page.slug + '"') || urls.includes(url)) {
    throw Error('Missing home link or duplicate URL for ' + page.slug);
  }
  urls.push(url);
  const isProfile = page === profile;
  const trail = isProfile ? [home] : [home, {name:profile.name, url:supplierUrl}];
  trail.push({name:page.name, url});
  const breadcrumb = {
    '@type':'BreadcrumbList', '@id': url + '#breadcrumb',
    itemListElement: trail.map(({name, url}, i) => ({
      '@type':'ListItem', position:i + 1, name, item:url
    }))
  };
  const webpage = {
    '@type': isProfile ? 'AboutPage' : 'WebPage', '@id':url + '#webpage',
    url, name:page.title, description:page.description, inLanguage:'en-US',
    isPartOf: websiteRef, publisher: orgRef, breadcrumb:{'@id':breadcrumb['@id']},
    ...(isProfile ? {mainEntity:orgRef} : {about:{'@type':'Thing',name:page.name}})
  };
  const schema = {'@context':'https://schema.org','@graph':[company,website,webpage,breadcrumb]};
  const pageTitle = escapeAttribute(page.title);
  const summary = escapeAttribute(page.description);
  const meta = [
    '<title>' + pageTitle + '</title>',
    '<meta name="description" content="' + summary + '">',
    '<link rel="canonical" href="' + url + '">',
    '<meta property="og:title" content="' + pageTitle + '">',
    '<meta property="og:description" content="' + summary + '">',
    '<meta property="og:url" content="' + url + '">',
    ...metadata.filter(([, key]) => !['og:site_name','og:image','twitter:card'].includes(key))
      .map(([attr, key, value]) => {
        const content = key === 'twitter:title' ? pageTitle : key === 'twitter:description' ? summary : value;
        return `<meta ${attr}="${key}" content="${content}">`;
      })
  ].join('\n');
  let html = supplierTemplate.replace('<!-- page-meta -->', meta)
    .replace('<!-- brand-link -->', brand)
    .replace('<!-- supplier-data -->', '<script type="application/ld+json">' + JSON.stringify(schema) + '</script>');
  if (!isProfile) {
    await fs.access('dist/assets/' + page.hero);
    html = replaceOne(html, /<main>[\s\S]*?<\/main>/g, renderGuide(page, company.email));
  }
  if (!html.includes('href="' + url + '"') || !html.includes('aria-label="MR.WHEELS home"') ||
      !html.includes('<h1>') || html.includes('noindex')) throw Error('Incomplete page at ' + url);
  await fs.mkdir('dist/' + page.slug, {recursive:true});
  await fs.writeFile('dist/' + page.slug + '/index.html', html);
}
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(url => '  <url><loc>' + url + '</loc></url>'),
  '</urlset>', ''
].join('\n');
await fs.writeFile('dist/sitemap.xml',sitemap);
console.log('PUBLIC_PAGES_OK',urls);

// Check the finished pages, including generated metadata and print-only markup.
const companyWithSuffix = /\bmr[.\s-]*wheels[\s,]*l\.?\s*l\.?\s*c\b/i;
for (const file of await fs.readdir('dist', {recursive: true})) {
  if (!file.endsWith('.html')) continue;
  const source = await fs.readFile('dist/' + file, 'utf8');
  const html = source.replace(/&(?:nbsp|#160|#xa0);|%20/gi, ' ');
  if (companyWithSuffix.test(html) || companyWithSuffix.test(html.replace(/<[^>]+>/g, ' '))) {
    throw Error('Use the public brand MR.WHEELS without a company suffix in ' + file);
  }
}
