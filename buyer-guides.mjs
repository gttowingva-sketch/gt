// The buyer guides share the federal profile's header, print layout and contact details.
export const guides = [
  {
    slug: 'nsn-parts-sourcing',
    name: 'NSN parts sourcing',
    title: 'NSN Parts Sourcing for Federal Buyers | MR.WHEELS',
    description: 'Request a quote by National Stock Number (NSN) or manufacturer’s part number. Review sourcing, packaging, and delivery requirements.',
    hero: 'warehouse-scene.webp', width: 1383, height: 972,
    headline: 'NSN parts sourcing',
    intro: 'MR.WHEELS reviews each National Stock Number (NSN) or manufacturer’s part number against the sourcing and documentation requirements in your request for quotation (RFQ).',
    label: 'Part identification',
    heading: 'What we check before quoting',
    items: [
      ['NSN and part number', 'We compare the NSN, manufacturer’s part number, and revision to confirm the requested item.'],
      ['Source restrictions', 'If your RFQ specifies an approved source, we check the manufacturer’s CAGE code and part number against it.'],
      ['Quantity and packaging', 'We verify the unit of issue, pack size, labeling, and preservation requirements.']
    ],
    exampleTitle: 'When a part number changes',
    example: 'If a manufacturer replaces a part number, we flag the change and ask you to confirm whether the replacement is acceptable.',
    actionTitle: 'Prepare your RFQ',
    steps: [
      ['Identify each line.', 'List the NSN, part number, manufacturer, and revision if available. Specify any source restrictions.'],
      ['Define the quantity.', 'Include the unit of issue, pack size, and required inspection or traceability records.'],
      ['Set both deadlines.', 'Include the quote deadline and time zone, required delivery date, and destination ZIP code.']
    ],
    fields: ['NSN or manufacturer part number','Manufacturer and CAGE code, if specified','Revision and allowed sources','Quantity and unit of issue','Packaging, inspection, and traceability','Quote deadline and time zone','Delivery date and destination ZIP code'],
    related: 'Vehicle &amp; Equipment Parts', relatedSlug: 'vehicle-trailer-parts'
  },
  {
    slug: 'vehicle-trailer-parts',
    name: 'Vehicle & Equipment Parts',
    title: 'Vehicle & Equipment Parts for Federal Fleets | MR.WHEELS',
    description: 'Source replacement parts for government vehicles and equipment. Request a quote for brake, suspension, drivetrain, or hydraulic components by NSN or part number.',
    hero: 'hero-military-vehicles-v2.webp', width: 1536, height: 1024,
    headline: 'Vehicle &amp; Equipment Parts',
    intro: 'MR.WHEELS sources replacement parts for government vehicles and equipment. We review part numbers, assembly specifications, and delivery requirements before quoting.',
    label: 'Wholesale supply · NAICS 423120',
    heading: 'Parts by assembly',
    items: [
      ['Brakes and wheel ends', 'Brake assemblies, wheel bearings, seals, and hubs. Specify the axle model and mounting position to identify the correct part.'],
      ['Suspension, steering, and drivetrain', 'Bushings, springs, tie rods, and drive shafts. Include the vehicle model, year, and assembly number when available.'],
      ['Hydraulics and equipment hardware', 'Hydraulic hoses, fittings, seals, and mounting hardware. For repair kits, specify the kit number and whether you need the full kit or individual components.']
    ],
    exampleTitle: 'For a mixed fleet',
    example: 'Group requests by part number and delivery site. Note any differences in model year or axle configuration.',
    actionTitle: 'Request a parts quote',
    steps: [
      ['Identify the part.', 'Provide the NSN or manufacturer’s part number. If unavailable, list the vehicle or equipment model, assembly, and part location.'],
      ['Specify the order.', 'State the quantity and unit of issue. Include any manufacturer, packaging, or traceability requirements.'],
      ['Confirm delivery.', 'List the destination ZIP code and required delivery date for each shipment.']
    ],
    fields: ['Vehicle or equipment model and year','Axle, assembly, or position','Manufacturer, part number, or NSN','Quantity and unit (each or kit)','Sourcing, packaging, and documentation','Destination ZIP code and delivery date','Quote deadline and time zone'],
    related: 'How to request a quote by NSN', relatedSlug: 'nsn-parts-sourcing'
  }
];

export function renderGuide(page, email) {
  const { name, hero, width, height, headline, intro, label, heading, items, actionTitle, steps } = page;
  const subject = encodeURIComponent('RFQ – ' + name);
  const fields = page.fields.map(field => field + ': ').join('\r\n');
  const body = encodeURIComponent('Hello MR.WHEELS,\r\n\r\nPlease quote the following requirement.\r\n\r\n' + fields + '\r\n\r\nThank you,\r\n');
  const mail = 'mailto:' + email + '?subject=' + subject + '&amp;body=' + body;
  return `<main class="guide">
  <div class="hero">
    <img src="/assets/${hero}" alt="" width="${width}" height="${height}" fetchpriority="high">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/federal-supply">Federal supplier profile</a><span aria-hidden="true">/</span>
        <span aria-current="page">${name.replaceAll('&', '&amp;')}</span>
      </nav>
      <p class="eyebrow">MR.WHEELS · Federal supply</p>
      <h1>${headline}</h1>
      <p class="lead">${intro}</p>
      <div class="actions">
        <a href="${mail}">Open RFQ Draft <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></a>
        <a href="#request">Quote checklist <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 4v16m-7-7 7 7 7-7"/></svg></a>
      </div>
    </div>
  </div>
  <div class="wrap detail">
    <section aria-labelledby="scope">
      <p class="eyebrow">${label}</p>
      <h2 id="scope">${heading}</h2>
      <ul class="products">
        ${items.map(([group, detail]) => `<li><h3>${group}</h3><p>${detail}</p></li>`).join('\n        ')}
      </ul>
      <aside class="aside-note"><strong>${page.exampleTitle}</strong>${page.example}</aside>
      <a class="list-link" href="/${page.relatedSlug}">${page.related}<span aria-hidden="true">→</span></a>
    </section>
    <section class="request" aria-labelledby="request">
      <p class="eyebrow">Request for quotation</p>
      <h2 id="request">${actionTitle}</h2>
      <ol>
        ${steps.map(([title, detail]) => `<li><div><strong>${title}</strong> ${detail}</div></li>`).join('\n        ')}
      </ol>
      <a class="email" href="${mail}">${email}</a>
      <p class="note">The link opens a draft in your email app. Please leave out controlled or sensitive technical data. Contact us first to arrange an appropriate exchange.</p>
      <a class="list-link" href="/federal-supply">Federal supplier profile · CAGE 24AQ8 <span aria-hidden="true">→</span></a>
    </section>
  </div>
</main>`;
}
