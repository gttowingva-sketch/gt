import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
// Run the unchanged live-site build first. This module only adds the approved band.
await import('./refinement-build.mjs');
const before=await fs.readFile('dist/index.html','utf8');
if(before.includes('id="automotive-network"'))throw Error('Automotive network already exists: refusing to duplicate it.');
const section=await fs.readFile('automotive-network.html','utf8');
const css=await fs.readFile('automotive-network.css','utf8');
const marker='<!-- automotive-network -->';
if (before.split(marker).length !== 2 || !before.includes('id="automotive"') ||
    before.indexOf('id="automotive"') > before.indexOf(marker) ||
    before.indexOf(marker) > before.indexOf('id="about"')) {
  throw Error('Expected one partner band slot after dealership and fleet services, before About.');
}
const style=`<style id="mrw-automotive-network-css">${css}</style>`;
const after=before.replace(marker,section).replace('</head>',style+'</head>');
if(after.replace(section,marker).replace(style,'')!==before)throw Error('Unrelated content changed.');
const manifest=JSON.parse(await fs.readFile('automotive-network-manifest.json','utf8'));
if(manifest.logos.length!==10)throw Error('Exactly ten approved logos are required.');
await fs.mkdir('dist/assets/automotive-network',{recursive:true});
for(const logo of manifest.logos){
 const bytes=await fs.readFile(`automotive-network-assets/${logo.id}.png`);
 if(createHash('sha256').update(bytes).digest('hex')!==logo.sha256)throw Error(`Logo checksum mismatch: ${logo.id}`);
 await fs.writeFile(`dist/assets/automotive-network/${logo.id}.png`,bytes);
}
await fs.writeFile('dist/index.html',after);
await fs.writeFile('dist/automotive-network-status.json',JSON.stringify({
 revision:'automotive-network-20261002',approvedLogoCount:10,
 placement:'After dealership and fleet services, before About',
 originalPageUnchangedOutsideNewBand:true,
 approvedSourceSha256:manifest.approvedSourceSha256,
 baselineSha256:createHash('sha256').update(before).digest('hex'),
 pageSha256:createHash('sha256').update(after).digest('hex')
},null,2));
console.log('AUTOMOTIVE_NETWORK_OK: 10 exact approved logo crops; real HTML text; original page otherwise unchanged.');
