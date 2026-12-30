// The buyer guides share the federal profile's header, print layout and contact details.
export const guides = [
  {
    slug: 'nsn-parts-sourcing',
    name: 'NSN parts sourcing',
    title: 'NSN Parts Sourcing for Federal Buyers | MR.WHEELS LLC',
    description: 'Request a quote by National Stock Number (NSN) or manufacturer part number. Check source restrictions, unit of issue, traceability and delivery details.',
    hero: 'warehouse-scene.webp', width: 1383, height: 972,
    headline: 'NSN parts sourcing',
    intro: 'Have a National Stock Number (NSN) or a manufacturer part number? MR.WHEELS LLC checks the item, permitted sources and documentation before quoting parts for federal agencies and defense contractors.',
    label: 'Part identification',
    heading: 'What we check before quoting',
    items: [
      ['NSN and manufacturer reference', 'An NSN identifies a supply item. A manufacturer’s part number identifies a specific product. When both appear on your request, send both so we can compare the references and any required revision.'],
      ['Source restrictions', 'If the requirement names an approved manufacturer, include its CAGE code and part number. We check the offered source against those details and flag any mismatch before quoting.'],
      ['Quantity and packaging', 'A request for 30 boxes differs from a request for 30 individual items. We confirm the unit of issue, pack size and any individual labeling or preservation requirements.']
    ],
    exampleTitle: 'When a part number changes',
    example: 'If a manufacturer offers a successor part, we identify the change and ask for direction. A catalog cross-reference alone does not establish acceptance.',
    actionTitle: 'Build your RFQ',
    steps: [
      ['Identify each line.', 'List the NSN, part number, manufacturer and revision when available. Specify whether alternatives are permitted.'],
      ['Define the quantity.', 'Include the unit of issue, required pack size and any inspection or traceability documents.'],
      ['Set both deadlines.', 'Include the quote due date and time zone, delivery date and destination ZIP code.']
    ],
    fields: ['NSN or manufacturer part number','Manufacturer and CAGE, if specified','Revision and allowed sources','Quantity and unit of issue','Packaging, inspection and traceability','Quote deadline and time zone','Delivery date and destination ZIP code'],
    related: 'Vehicle and trailer parts', relatedSlug: 'vehicle-trailer-parts'
  },
  {
    slug: 'vehicle-trailer-parts',
    name: 'Vehicle and trailer parts',
    title: 'Vehicle & Trailer Parts for Federal Fleets | MR.WHEELS LLC',
    description: 'Source new vehicle and trailer parts for government fleets. Request pricing on brake, suspension, drivetrain, hub and trailer components by part number or NSN.',
    hero: 'hero-military-vehicles-v2.webp', width: 1536, height: 1024,
    headline: 'Vehicle &amp; trailer parts',
    intro: 'MR.WHEELS LLC sources new replacement parts for government vehicles and trailers. We match each request to the specified model, axle or assembly and confirm the required quantities before quoting.',
    label: 'Wholesale supply · NAICS 423120',
    heading: 'Parts by assembly',
    items: [
      ['Brakes and wheel ends', 'Brake components, bearings, seals and hub assemblies. An axle model and the required position help distinguish similar parts on the same vehicle.'],
      ['Suspension and drivetrain', 'Bushings, springs, steering components and drivetrain parts. Include the platform, model year and any manufacturer part number on the existing assembly.'],
      ['Trailer components and hardware', 'Deck hardware, fasteners, hose assemblies and suspension parts. For a kit, identify the kit number and specify whether you need the complete set or individual components.']
    ],
    exampleTitle: 'For a mixed fleet',
    example: 'Group identical parts by part number and list quantities separately for each delivery site. Flag model years or axle configurations that may need different components.',
    actionTitle: 'Request a parts quote',
    steps: [
      ['Identify the part.', 'Provide the manufacturer part number or NSN. If neither is available, include the vehicle or trailer model, assembly and position.'],
      ['Specify the order.', 'State the number of individual parts or complete kits. Note any required manufacturer, packaging or traceability records.'],
      ['Confirm delivery.', 'List the destination ZIP code and required arrival date. Let us know if you need a single shipment or separate deliveries.']
    ],
    fields: ['Vehicle or trailer model and year','Axle, assembly or position','Manufacturer, part number or NSN','Quantity and unit (each or kit)','Sourcing, packaging and documentation','Destination ZIP code and delivery date','Quote deadline and time zone'],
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
        <span aria-current="page">${name}</span>
      </nav>
      <p class="eyebrow">MR.WHEELS LLC · Federal supply</p>
      <h1>${headline}</h1>
      <p class="lead">${intro}</p>
      <div class="actions">
        <a href="${mail}">Start RFQ email <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></a>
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
