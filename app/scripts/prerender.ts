/**
 * After `vite build`: one static HTML page per language for home, every zone and every product
 * (title, description, canonical, hreflang, Open Graph, JSON-LD and readable content inside #root),
 * plus sitemap.xml, robots.txt, 404.html and a Google Merchant feed per language.
 * React replaces the static content on load; crawlers and AI agents read it as is.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { BOOK, BUNDLES, CATS, bundleTotal, bundlesFor, bundlesForCat, money, pad, type Bundle, type Product } from '../src/data';
import { LANGS, applyLang, prefixFor, t, type Lang } from '../src/i18n';
import { hrefFor, type Route } from '../src/routes';
import { VARIANTS } from '../src/shopify';
import { SITE, CONTACT_EMAIL, HANDLING_DAYS, RETURN_DAYS, SHIPPING_EUR, SHIP_TO, TRANSIT_DAYS, aboutText, aboutTitle, countryNames, faq, faqTitle, kitItems, kitsTitle, metaFor, shipLine, zoneKeywords } from '../src/seo';

const DIST = join(import.meta.dirname, '..', 'dist');
const TEMPLATE = readFileSync(join(DIST, 'index.html'), 'utf8');
const LOGO = SITE + '/survivalbase-logo.png';
const SHARE = SITE + '/social/share-image-1200x630.png';
const TODAY = new Date().toISOString().slice(0, 10);

const ORG = SITE + '/#org';
/** IndexNow key (Bing, and through it ChatGPT search, Yandex, Seznam): public by design, the file at the site root proves ownership. */
const INDEXNOW_KEY = 'b475a61b018e224f65231074c9ea5454';
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'meta-externalagent', 'MistralAI-User', 'Bingbot'];

const GOOGLE_CATEGORY: Record<string, string> = {
  energy: 'Hardware > Power & Electrical Supplies',
  water: 'Sporting Goods > Outdoor Recreation > Camping & Hiking',
  food: 'Home & Garden > Lawn & Garden > Gardening',
  comms: 'Electronics > Communications',
  shelter: 'Sporting Goods > Outdoor Recreation > Camping & Hiking > Tents',
  fire: 'Sporting Goods > Outdoor Recreation > Camping & Hiking',
  nav: 'Sporting Goods > Outdoor Recreation > Camping & Hiking',
  storage: 'Home & Garden > Kitchen & Dining > Food Storage',
  medic: 'Health & Beauty > Health Care > First Aid',
  tools: 'Hardware > Tools',
  security: 'Home & Garden > Business & Home Security',
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s: string, n = 158) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
const abs = (r: Route, lang: Lang) => SITE + hrefFor(r, lang);
const sellable = (p: Product) => p.price !== null && !!p.image && VARIANTS[p.id] !== undefined;
const img = (src: string) => (src.includes('cdn.shopify.com') ? src + (src.includes('?') ? '&' : '?') + 'width=1200' : src);

interface Page { route: Route; title: string; description: string; image: string; body: string; jsonld: object[]; type: string; price?: string }

function offer(p: Product, url: string) {
  return {
    '@type': 'Offer', url, price: p.price!.toFixed(2), priceCurrency: 'EUR',
    availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition',
    seller: { '@id': ORG },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: SHIPPING_EUR.toFixed(2), currency: 'EUR' },
      shippingDestination: SHIP_TO.map(c => ({ '@type': 'DefinedRegion', addressCountry: c })),
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: HANDLING_DAYS[0], maxValue: HANDLING_DAYS[1], unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: TRANSIT_DAYS[0], maxValue: TRANSIT_DAYS[1], unitCode: 'DAY' },
      },
    },
    hasMerchantReturnPolicy: RETURN_POLICY,
  };
}

const RETURN_POLICY = {
  '@type': 'MerchantReturnPolicy', applicableCountry: SHIP_TO,
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: RETURN_DAYS,
  returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
};

/** The shop itself: named once on the home page in full, referenced by @id everywhere else. */
const organization = () => ({
  '@type': 'OnlineStore', '@id': ORG, name: 'SurvivalBase', url: SITE + '/', logo: LOGO, image: SHARE, email: CONTACT_EMAIL,
  description: aboutText(),
  address: { '@type': 'PostalAddress', streetAddress: 'Square de Meeûs 35', postalCode: '1000', addressLocality: 'Bruxelles', addressCountry: 'BE' },
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: CONTACT_EMAIL, availableLanguage: LANGS.map(l => l.code) },
  areaServed: SHIP_TO.map(c => ({ '@type': 'Country', name: c })),
  hasMerchantReturnPolicy: RETURN_POLICY,
});

function kitList(kits: Bundle[], lang: Lang) {
  if (!kits.length) return '';
  return '<ul>' + kits.map(b => `<li><a href="${hrefFor({ view: 'kit', id: b.id }, lang)}">${esc(b.name)}</a> · ${esc(t('kit.items', { n: b.items.length }))} · ${esc(money(bundleTotal(b)))} · ${esc(b.blurb)}</li>`).join('') + '</ul>';
}

/** About, kits and FAQ: the same block the home page shows under the scene. */
function info(lang: Lang) {
  return `<section><h2>${esc(aboutTitle())}</h2><p>${esc(aboutText())}</p>`
    + `<h2>${esc(kitsTitle())}</h2>${kitList(BUNDLES, lang)}`
    + `<h2>${esc(faqTitle())}</h2>${faq().map(f => `<details open><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>`;
}

function breadcrumb(items: [string, string][]) {
  return { '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) };
}

function productList(items: Product[], lang: Lang) {
  return '<ul>' + items.map(p => `<li><a href="${hrefFor({ view: 'product', id: p.id }, lang)}">${esc(p.name)}</a> · ${esc(money(p.price))} · ${esc(p.tagline)}</li>`).join('') + '</ul>';
}

/** Links only: on a product page the neighbours' prices and taglines would outweigh the product's own text. */
function nameList(items: { name: string; href: string }[]) {
  return '<ul>' + items.map(x => `<li><a href="${x.href}">${esc(x.name)}</a></li>`).join('') + '</ul>';
}

function zoneNav(lang: Lang) {
  return '<nav><ul>' + CATS.map(c => `<li><a href="${hrefFor({ view: 'cat', id: c.id }, lang)}">${esc(c.name)}</a></li>`).join('') + '</ul></nav>';
}

function pages(lang: Lang): Page[] {
  const home = abs({ view: 'home' }, lang);
  const out: Page[] = [{
    route: { view: 'home' }, type: 'website',
    ...metaFor({ view: 'home' }),
    image: SHARE,
    body: `<h1>${esc(t('home.h1'))}</h1><p>${esc(t('home.intro'))}</p>` + zoneNav(lang)
      + `<p>${esc(BOOK.name)} · ${esc(money(BOOK.price))}</p>` + info(lang),
    jsonld: [
      organization(),
      { '@type': 'WebSite', '@id': SITE + '/#site', name: 'SurvivalBase', alternateName: 'Survival Base', url: home, inLanguage: lang, publisher: { '@id': ORG } },
      { '@type': 'FAQPage', '@id': home + '#faq', inLanguage: lang, mainEntity: faq().map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      { '@type': 'ItemList', name: kitsTitle(), itemListElement: BUNDLES.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, url: abs({ view: 'kit', id: b.id }, lang) })) },
    ],
  }];
  for (const b of BUNDLES) {
    const url = abs({ view: 'kit', id: b.id }, lang);
    const items = kitItems(b);
    out.push({
      route: { view: 'kit', id: b.id }, type: 'website',
      ...metaFor({ view: 'kit', id: b.id }),
      image: items.find(p => p.image)?.image ?? SHARE,
      body: `<p>${esc(t('kit.items', { n: items.length }))}</p><h1>${esc(b.name)}</h1><p>${esc(b.blurb)}</p><p>${esc(money(bundleTotal(b)))}</p><p>${esc(shipLine())}</p>`
        + productList(items, lang) + `<h2>${esc(kitsTitle())}</h2>` + nameList(BUNDLES.filter(x => x.id !== b.id).map(x => ({ name: x.name, href: hrefFor({ view: 'kit', id: x.id }, lang) }))) + zoneNav(lang),
      jsonld: [
        { '@type': 'CollectionPage', name: b.name, description: b.blurb, url, inLanguage: lang, isPartOf: { '@id': SITE + '/#site' },
          mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs({ view: 'product', id: p.id }, lang), name: p.name })) } },
        breadcrumb([['SurvivalBase', home], [b.name, url]]),
      ],
    });
  }
  for (const c of CATS) {
    const url = abs({ view: 'cat', id: c.id }, lang);
    out.push({
      route: { view: 'cat', id: c.id }, type: 'website',
      ...metaFor({ view: 'cat', id: c.id }),
      image: c.items.find(p => p.image)?.image ?? SHARE,
      body: `<p>${esc(t('cat.kicker', { where: t(`where.${c.where}`).toUpperCase(), n: pad(c.ch) }))}</p><h1>${esc(c.name)}</h1><p>${esc(c.blurb)}</p><p>${esc(zoneKeywords(c.id))}</p>`
        + `<h2>${esc(t('cat.onShelf'))}</h2>` + productList(c.items, lang)
        + (bundlesForCat(c.id).length ? `<h2>${esc(t('cat.kits'))}</h2>` + kitList(bundlesForCat(c.id), lang) : '') + zoneNav(lang),
      jsonld: [
        { '@type': 'CollectionPage', name: c.name, description: zoneKeywords(c.id) + '. ' + c.blurb, url, inLanguage: lang, isPartOf: { '@id': SITE + '/#site' },
          mainEntity: { '@type': 'ItemList', itemListElement: c.items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs({ view: 'product', id: p.id }, lang), name: p.name })) } },
        breadcrumb([['SurvivalBase', home], [c.name, url]]),
      ],
    });
    for (const p of c.items) {
      const purl = abs({ view: 'product', id: p.id }, lang);
      const specs = p.spec.split(' · ');
      out.push({
        route: { view: 'product', id: p.id }, type: 'product',
        ...metaFor({ view: 'product', id: p.id }),
        image: p.image ?? LOGO, price: sellable(p) ? p.price!.toFixed(2) : undefined,
        body: `<p><a href="${hrefFor({ view: 'cat', id: c.id }, lang)}">${esc(c.name)}</a></p><h1>${esc(p.name)}</h1><p>${esc(p.tagline)}</p>`
          + `<p>${esc(money(p.price))}</p><ul>${specs.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`
          + (p.image ? `<img src="${esc(img(p.image))}" alt="${esc(p.name)}" width="600" height="600">` : '')
          + `<p>${esc(shipLine())}</p>`
          + (bundlesFor(p.id).length ? `<h2>${esc(t('product.useWith'))}</h2>` + nameList(bundlesFor(p.id).map(b => ({ name: b.name, href: hrefFor({ view: 'kit', id: b.id }, lang) }))) : '')
          + `<h2>${esc(t('product.sameShelf'))}</h2>` + nameList(c.items.filter(x => x.id !== p.id).map(x => ({ name: x.name, href: hrefFor({ view: 'product', id: x.id }, lang) }))),
        jsonld: [
          { '@type': 'Product', '@id': purl + '#product', name: p.name, description: p.tagline + ' ' + specs.join(', '), sku: p.id, category: c.name, url: purl, inLanguage: lang,
            ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
            image: (p.gallery ?? (p.image ? [p.image] : [])).map(img),
            additionalProperty: specs.map(s => ({ '@type': 'PropertyValue', name: 'Spec', value: s })),
            ...(sellable(p) ? { offers: offer(p, purl) } : {}) },
          breadcrumb([['SurvivalBase', home], [c.name, abs({ view: 'cat', id: c.id }, lang)], [p.name, purl]]),
        ],
      });
    }
  }
  return out;
}

function alternates(r: Route) {
  return LANGS.map(l => `<link rel="alternate" hreflang="${l.hreflang}" href="${abs(r, l.code)}">`).join('')
    + `<link rel="alternate" hreflang="x-default" href="${abs(r, 'en')}">`;
}

function html(pg: Page, lang: Lang, noindex = false) {
  const url = abs(pg.route, lang);
  const locale = LANGS.find(l => l.code === lang)!.locale;
  const head = [
    `<title>${esc(pg.title)}</title>`,
    `<meta name="description" content="${esc(pg.description)}">`,
    noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">` + alternates(pg.route),
    `<meta property="og:type" content="${pg.type}"><meta property="og:site_name" content="SurvivalBase"><meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(pg.title)}"><meta property="og:description" content="${esc(pg.description)}">`,
    `<meta property="og:image" content="${esc(img(pg.image))}"><meta property="og:locale" content="${locale}">`,
    LANGS.filter(l => l.code !== lang).map(l => `<meta property="og:locale:alternate" content="${l.locale}">`).join(''),
    `<meta property="og:image:alt" content="${esc(pg.title)}">` + (pg.price ? `<meta property="product:price:amount" content="${pg.price}"><meta property="product:price:currency" content="EUR">` : ''),
    `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(pg.title)}"><meta name="twitter:description" content="${esc(pg.description)}"><meta name="twitter:image" content="${esc(img(pg.image))}">`,
    noindex ? '' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">',
    `<link rel="alternate" type="text/markdown" title="SurvivalBase for AI assistants" href="${SITE}${prefixFor(lang)}/llms-full.txt">`,
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': pg.jsonld }).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
  return TEMPLATE
    .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root"><main>${pg.body}</main></div>`);
}

function write(path: string, content: string) {
  const file = join(DIST, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

function feed(lang: Lang) {
  const items = CATS.flatMap(c => c.items.filter(sellable).map(p => {
    const extra = (p.gallery ?? []).filter(src => src !== p.image).slice(0, 10);
    return `<item>
<g:id>${p.id}</g:id>
<g:item_group_id>${p.id}</g:item_group_id>
<title>${esc(clip(p.name + ' · ' + p.tagline, 150))}</title>
<description>${esc(p.tagline + ' ' + p.spec.split(' · ').join(', ') + '.')}</description>
<link>${abs({ view: 'product', id: p.id }, lang)}</link>
<g:image_link>${esc(img(p.image!))}</g:image_link>
${extra.map(src => `<g:additional_image_link>${esc(img(src))}</g:additional_image_link>`).join('\n')}
<g:availability>in_stock</g:availability>
<g:price>${p.price!.toFixed(2)} EUR</g:price>
<g:condition>new</g:condition>
${p.brand ? `<g:brand>${esc(p.brand)}</g:brand>\n` : ''}<g:identifier_exists>no</g:identifier_exists>
<g:google_product_category>${esc(GOOGLE_CATEGORY[c.id] ?? 'Sporting Goods > Outdoor Recreation')}</g:google_product_category>
<g:product_type>${esc('SurvivalBase > ' + c.name)}</g:product_type>
${SHIP_TO.map(cc => `<g:shipping><g:country>${cc}</g:country><g:price>${SHIPPING_EUR.toFixed(2)} EUR</g:price><g:min_handling_time>1</g:min_handling_time><g:max_handling_time>3</g:max_handling_time><g:min_transit_time>5</g:min_transit_time><g:max_transit_time>12</g:max_transit_time></g:shipping>`).join('\n')}
</item>`;
  }));
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>SurvivalBase (${lang})</title>
<link>${abs({ view: 'home' }, lang)}</link>
<description>${esc(t('home.h1'))}</description>
${items.join('\n')}
</channel>
</rss>
`;
}

/** Plain-text catalogue for AI assistants (llms.txt convention): every fact on the site, no markup to parse. */
function llmsFull(lang: Lang) {
  const line = (p: Product) => `- [${p.name}](${abs({ view: 'product', id: p.id }, lang)}): ${money(p.price)}. ${p.tagline} ${p.spec.split(' · ').join(', ')}.${p.brand ? ' Brand: ' + p.brand + '.' : ''}`;
  return [
    `# SurvivalBase`, '', `> ${metaFor({ view: 'home' }).description}`, '',
    aboutText(), '',
    `- Website: ${abs({ view: 'home' }, lang)}`, `- Contact: ${CONTACT_EMAIL}`, `- Address: Square de Meeûs 35, 1000 Bruxelles, Belgium`,
    `- Ships to: ${countryNames().join(', ')}`, `- Shipping: ${money(SHIPPING_EUR)} flat per order`,
    `- Delivery: ${HANDLING_DAYS[0]}-${HANDLING_DAYS[1]} days handling, then ${TRANSIT_DAYS[0]}-${TRANSIT_DAYS[1]} days transit`,
    `- Returns: ${RETURN_DAYS} days, by post, return shipping paid by the customer`, `- Prices in EUR. Last updated ${TODAY}.`, '',
    `## ${BOOK.name}`, '', `${money(BOOK.price)}. ${t('scene.guidePanel')} ${t('scene.guideEdition')}.`, '',
    `## ${kitsTitle()}`, '',
    ...BUNDLES.map(b => `- [${b.name}](${abs({ view: 'kit', id: b.id }, lang)}): ${money(bundleTotal(b))}, ${b.items.length} items. ${b.blurb} ${kitItems(b).map(p => p.name).join('; ')}.`), '',
    ...CATS.flatMap(c => [`## ${c.name}: ${zoneKeywords(c.id)}`, '', `${c.blurb} ${abs({ view: 'cat', id: c.id }, lang)}`, '', ...c.items.map(line), '']),
    `## ${faqTitle()}`, '',
    ...faq().flatMap(f => [`### ${f.q}`, '', f.a, '']),
  ].join('\n');
}

/** Old "/product/water-6/" address: a page that sends visitors and search engines to the readable one. */
function moved(path: string) {
  return `<!doctype html><html><head><meta charset="UTF-8"><title>SurvivalBase</title><link rel="canonical" href="${SITE + path}"><meta http-equiv="refresh" content="0;url=${path}"></head><body><a href="${path}">${SITE + path}</a></body></html>`;
}

const urls: string[] = [];
let count = 0;
for (const { code } of LANGS) {
  applyLang(code);
  for (const pg of pages(code)) {
    const path = hrefFor(pg.route, code);
    write(join(path, 'index.html'), html(pg, code));
    count++;
    if (pg.route.view === 'product') write(join(prefixFor(code), 'product', pg.route.id, 'index.html'), moved(path));
    if (code === 'en') {
      const shot = pg.route.view === 'product' && pg.image !== LOGO ? `<image:image><image:loc>${esc(img(pg.image))}</image:loc></image:image>` : '';
      urls.push(`<url><loc>${abs(pg.route, 'en')}</loc><lastmod>${TODAY}</lastmod>`
        + LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${abs(pg.route, l.code)}"/>`).join('')
        + `<xhtml:link rel="alternate" hreflang="x-default" href="${abs(pg.route, 'en')}"/>${shot}</url>`);
    }
  }
  write(`feeds/google-${code}.xml`, feed(code));
  write(join(prefixFor(code), 'llms-full.txt'), llmsFull(code));
}
const slugs = CATS.flatMap(c => c.items.map(p => p.slug));
if (new Set(slugs).size !== slugs.length) throw new Error('prerender: two products share an address');
// Every language version is listed (each <url> carries the full set of alternates, as Google asks).
const all = LANGS.flatMap(l => urls.map(u => u.replace(/<loc>[^<]*<\/loc>/, m => m.replace(SITE + '/', SITE + prefixFor(l.code) + '/'))));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${all.join('\n')}
</urlset>
`);
// Search engines and AI assistants are all welcome; the named list makes that explicit for the bots that look for their own name.
write('robots.txt', `User-agent: *
Allow: /

${AI_BOTS.map(b => `User-agent: ${b}`).join('\n')}
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);
applyLang('en');
write('llms.txt', [
  '# SurvivalBase', '', `> ${metaFor({ view: 'home' }).description}`, '', aboutText(), '',
  '## Full catalogue, prices, kits, shipping and FAQ', '',
  ...LANGS.map(l => `- [${l.label}](${SITE}${prefixFor(l.code)}/llms-full.txt)`), '',
  '## Zones', '', ...CATS.map(c => `- [${c.name}](${abs({ view: 'cat', id: c.id }, 'en')}): ${zoneKeywords(c.id)}`), '',
  `## ${kitsTitle()}`, '', ...BUNDLES.map(b => `- [${b.name}](${abs({ view: 'kit', id: b.id }, 'en')}): ${b.blurb}`), '',
  '## Data', '', `- [Sitemap](${SITE}/sitemap.xml)`, ...LANGS.map(l => `- [Product feed ${l.label}](${SITE}/feeds/google-${l.code}.xml)`), '',
].join('\n'));
write(INDEXNOW_KEY + '.txt', INDEXNOW_KEY);
// GitHub Pages serves this for unknown addresses; the app reads the path and shows the right page or home.
write('404.html', html(pages('en')[0], 'en', true));
console.log(`prerender: ${count} pages, ${all.length} sitemap entries, ${LANGS.length} feeds, ${CATS.flatMap(c => c.items).filter(sellable).length} feed items per language`);
