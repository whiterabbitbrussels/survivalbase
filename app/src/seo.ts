/**
 * Search and AI-answer text: page titles, descriptions, the "what we are" paragraph and the FAQ.
 * One source for the site (visible to visitors) and for the prerender (what crawlers read), so the two never differ.
 * Shipping and return figures mirror the rates and policies set in Shopify.
 */
import { BOOK, BUNDLES, BUNDLE_BY_ID, CATS, CAT_BY_ID, PRODUCT_BY_ID, bundleTotal, money, type Bundle } from './data';
import { currentLang, type Lang } from './i18n';
import type { Route } from './routes';

export const SITE = 'https://survivalbase.net';

/** EU countries the shop ships to at the flat rate set in Shopify. */
export const SHIP_TO = ['BE', 'NL', 'LU', 'FR', 'DE', 'AT', 'IT', 'ES', 'PT', 'IE'];
export const SHIPPING_EUR = 4.9;
export const HANDLING_DAYS = [1, 3] as const;
export const TRANSIT_DAYS = [5, 12] as const;
export const RETURN_DAYS = 14;
export const CONTACT_EMAIL = 'contact@survivalbase.net';

interface Text {
  homeTitle: string; homeDesc: string;
  zones: Record<string, string>;
  kitTitle: string; kitLine: string;
  aboutTitle: string; about: string; kitsTitle: string; shipLine: string;
  faqTitle: string;
  faq: { kit72: [string, string]; blackout: [string, string]; ship: [string, string]; delivery: [string, string]; returns: [string, string]; guide: [string, string]; contact: [string, string] };
}

const TEXT: Record<Lang, Text> = {
  en: {
    homeTitle: 'Survival & emergency preparedness gear, EU shipping · SurvivalBase',
    homeDesc: 'Emergency preparedness and off-grid gear, shipped in the EU: power stations, water filters, crank radios, first aid and ready-made 72-hour kits.',
    zones: {
      energy: 'Portable power stations, solar panels & emergency lighting',
      water: 'Water filters, purification & emergency water storage',
      food: 'Foraging, fishing & home growing gear',
      comms: 'Emergency radios, walkie-talkies & Meshtastic off-grid comms',
      shelter: 'Tents, tarps, bivvy bags & emergency sanitation',
      fire: 'Camp stoves, fire starters & emergency warmth',
      nav: 'Compasses, GPS trackers & map cases',
      storage: 'Long-term food storage: vacuum sealers, Mylar bags & grain mills',
      medic: 'First aid kits & IFAK pouches',
      tools: 'Headlamps, hatchets, saws & multi-tools',
      security: 'Solar security lights, motion alarms, Faraday bags & Geiger counters',
    },
    kitTitle: '{name} · {n}-item emergency kit · SurvivalBase',
    kitLine: 'The matching kit is "{kit}": {n} items, {total} in all: {items}.',
    aboutTitle: 'What SurvivalBase is',
    about: 'SurvivalBase is an online shop for emergency preparedness and off-grid living, run from Brussels, Belgium. The catalogue holds {n} products in {z} zones, from power and water to first aid and security, plus {k} ready-made kits and a printed guide. Orders ship to {c} EU countries at a flat {ship}.',
    kitsTitle: 'Ready-made kits',
    shipLine: 'Ships to {c} EU countries at a flat {ship}, delivery in about {a} to {b} days. Returns within {days} days.',
    faqTitle: 'Questions, answered plainly',
    faq: {
      kit72: ['What should a 72-hour emergency kit contain?', 'Enough to get through three days without power, tap water or shops: light, a radio, a way to charge a phone, safe drinking water, first aid, warmth and a way to navigate and signal. The European Commission\'s 2025 Preparedness Union Strategy advises households to keep essential supplies for at least 72 hours.'],
      blackout: ['What do I need for a power cut?', 'A power source, light that does not depend on the mains and a radio for news.'],
      ship: ['Where does SurvivalBase ship, and what does it cost?', 'We ship to {countries}. Shipping is a flat {ship} per order.'],
      delivery: ['How long does delivery take?', 'Orders are prepared in {h1} to {h2} days and delivered {t1} to {t2} days after that.'],
      returns: ['Can I return an order?', 'Yes, within {days} days of delivery, by post. Return shipping is paid by the customer.'],
      guide: ['What is Survival Base, the guide?', 'The book behind the shop, in print and PDF, {price}. It has one chapter for every zone of the base, {z} in all, on how to choose the gear, set it up and repair it.'],
      contact: ['How do I reach you?', 'Write to {email}. SurvivalBase is based at Square de Meeûs 35, 1000 Brussels, Belgium.'],
    },
  },
  fr: {
    homeTitle: 'Matériel de survie et de préparation aux urgences, livré en UE · SurvivalBase',
    homeDesc: 'Matériel de préparation aux urgences et d\'autonomie, livré dans l\'UE : stations d\'énergie, filtres à eau, radios à dynamo, premiers secours et kits 72 heures.',
    zones: {
      energy: 'Stations d\'énergie portables, panneaux solaires et éclairage de secours',
      water: 'Filtres à eau, purification et réserves d\'eau d\'urgence',
      food: 'Cueillette, pêche et culture à domicile',
      comms: 'Radios d\'urgence, talkies-walkies et communication hors réseau Meshtastic',
      shelter: 'Tentes, bâches, sacs de bivouac et toilettes d\'urgence',
      fire: 'Réchauds à bois, allume-feu et chaleur de secours',
      nav: 'Boussoles, traceurs GPS et porte-cartes',
      storage: 'Conservation longue durée : machines sous vide, sacs Mylar et moulins à grains',
      medic: 'Trousses de premiers secours et pochettes IFAK',
      tools: 'Lampes frontales, hachettes, scies et outils multifonctions',
      security: 'Éclairage solaire de sécurité, alarmes, sacs Faraday et compteurs Geiger',
    },
    kitTitle: '{name} · kit d\'urgence de {n} articles · SurvivalBase',
    kitLine: 'Le kit correspondant : « {kit} », {n} articles, {total} au total : {items}.',
    aboutTitle: 'SurvivalBase, en clair',
    about: 'SurvivalBase est une boutique en ligne de préparation aux urgences et de vie hors réseau, gérée depuis Bruxelles, en Belgique. Le catalogue compte {n} produits répartis en {z} zones, de l\'énergie et l\'eau aux premiers secours et à la sécurité, ainsi que {k} kits prêts à l\'emploi et un guide imprimé. Livraison dans {c} pays de l\'UE au tarif unique de {ship}.',
    kitsTitle: 'Kits prêts à l\'emploi',
    shipLine: 'Livraison dans {c} pays de l\'UE au tarif unique de {ship}, sous {a} à {b} jours environ. Retours sous {days} jours.',
    faqTitle: 'Questions fréquentes',
    faq: {
      kit72: ['Que doit contenir un kit d\'urgence 72 heures ?', 'De quoi tenir trois jours sans électricité, sans eau courante et sans magasins : de la lumière, une radio, de quoi recharger un téléphone, de l\'eau potable, des premiers secours, de la chaleur et de quoi s\'orienter et se signaler. La stratégie européenne pour une union de la préparation (2025) recommande aux ménages de disposer de provisions essentielles pour au moins 72 heures.'],
      blackout: ['De quoi ai-je besoin en cas de coupure de courant ?', 'Une source d\'énergie, un éclairage indépendant du secteur et une radio pour suivre les informations.'],
      ship: ['Où livre SurvivalBase, et à quel prix ?', 'Nous livrons dans les pays suivants : {countries}. La livraison coûte {ship} par commande, tarif unique.'],
      delivery: ['Quels sont les délais de livraison ?', 'Les commandes sont préparées en {h1} à {h2} jours, puis livrées en {t1} à {t2} jours.'],
      returns: ['Puis-je retourner une commande ?', 'Oui, dans les {days} jours suivant la livraison, par envoi postal. Les frais de retour sont à la charge du client.'],
      guide: ['Qu\'est-ce que Survival Base, le guide ?', 'Le livre derrière la boutique, en version imprimée et PDF, {price}. Un chapitre pour chaque zone de la base, {z} au total : comment choisir le matériel, l\'installer et le réparer.'],
      contact: ['Comment vous contacter ?', 'Écrivez à {email}. SurvivalBase est établie Square de Meeûs 35, 1000 Bruxelles, Belgique.'],
    },
  },
  nl: {
    homeTitle: 'Survival- en nooduitrusting, verzonden binnen de EU · SurvivalBase',
    homeDesc: 'Uitrusting voor noodsituaties en off-grid leven, verzonden binnen de EU: powerstations, waterfilters, opwindradio\'s, EHBO en kant-en-klare 72-uurskits.',
    zones: {
      energy: 'Draagbare powerstations, zonnepanelen en noodverlichting',
      water: 'Waterfilters, waterzuivering en noodwateropslag',
      food: 'Wildplukken, vissen en zelf kweken',
      comms: 'Noodradio\'s, walkietalkies en off-grid communicatie met Meshtastic',
      shelter: 'Tenten, tarps, bivakzakken en noodtoiletten',
      fire: 'Houtkachels, vuurstarters en noodwarmte',
      nav: 'Kompassen, gps-trackers en kaarthoezen',
      storage: 'Voedsel lang bewaren: vacumeermachines, mylarzakken en graanmolens',
      medic: 'EHBO-sets en IFAK-tassen',
      tools: 'Hoofdlampen, bijlen, zagen en multitools',
      security: 'Solar beveiligingslampen, bewegingsalarmen, faradaytassen en geigertellers',
    },
    kitTitle: '{name} · noodpakket met {n} artikelen · SurvivalBase',
    kitLine: 'De bijpassende kit: "{kit}", {n} artikelen, samen {total}: {items}.',
    aboutTitle: 'Wat SurvivalBase is',
    about: 'SurvivalBase is een webwinkel voor noodvoorbereiding en off-grid leven, gerund vanuit Brussel, België. De catalogus telt {n} producten in {z} zones, van energie en water tot EHBO en beveiliging, plus {k} kant-en-klare kits en een gedrukte gids. Verzending naar {c} EU-landen voor een vast tarief van {ship}.',
    kitsTitle: 'Kant-en-klare kits',
    shipLine: 'Verzending naar {c} EU-landen voor een vast tarief van {ship}, levering in ongeveer {a} tot {b} dagen. Retourneren binnen {days} dagen.',
    faqTitle: 'Veelgestelde vragen',
    faq: {
      kit72: ['Wat moet er in een noodpakket voor 72 uur zitten?', 'Genoeg om drie dagen door te komen zonder stroom, kraanwater of winkels: licht, een radio, een manier om een telefoon op te laden, veilig drinkwater, EHBO, warmte en middelen om te navigeren en de aandacht te trekken. De Europese strategie voor een paraatheidsunie (2025) raadt huishoudens aan om voor minstens 72 uur essentiële voorraden in huis te hebben.'],
      blackout: ['Wat heb ik nodig bij een stroomstoring?', 'Een stroombron, licht dat niet van het net afhangt en een radio voor het nieuws.'],
      ship: ['Waarheen verzendt SurvivalBase, en wat kost het?', 'We verzenden naar {countries}. Verzending kost een vast bedrag van {ship} per bestelling.'],
      delivery: ['Hoe lang duurt de levering?', 'Bestellingen worden in {h1} tot {h2} dagen klaargemaakt en daarna in {t1} tot {t2} dagen geleverd.'],
      returns: ['Kan ik een bestelling terugsturen?', 'Ja, binnen {days} dagen na levering, per post. De retourkosten zijn voor de klant.'],
      guide: ['Wat is Survival Base, de gids?', 'Het boek achter de winkel, gedrukt en als pdf, {price}. Eén hoofdstuk per zone van de basis, {z} in totaal: hoe je de uitrusting kiest, installeert en repareert.'],
      contact: ['Hoe bereik ik jullie?', 'Mail naar {email}. SurvivalBase is gevestigd aan de Square de Meeûs 35, 1000 Brussel, België.'],
    },
  },
  it: {
    homeTitle: 'Attrezzatura di sopravvivenza e per le emergenze, spedita in UE · SurvivalBase',
    homeDesc: 'Attrezzatura per le emergenze e la vita off-grid, spedita in UE: power station, filtri per l\'acqua, radio a manovella, primo soccorso e kit 72 ore già pronti.',
    zones: {
      energy: 'Power station portatili, pannelli solari e luci di emergenza',
      water: 'Filtri per l\'acqua, potabilizzazione e scorte d\'acqua di emergenza',
      food: 'Raccolta, pesca e coltivazione in casa',
      comms: 'Radio di emergenza, walkie-talkie e comunicazioni off-grid Meshtastic',
      shelter: 'Tende, teli, sacchi da bivacco e WC di emergenza',
      fire: 'Stufe a legna da campo, accendifuoco e calore di emergenza',
      nav: 'Bussole, localizzatori GPS e portacarte',
      storage: 'Conservazione a lungo termine: macchine sottovuoto, sacchetti Mylar e macine per cereali',
      medic: 'Kit di primo soccorso e borse IFAK',
      tools: 'Lampade frontali, accette, seghe e multiutensili',
      security: 'Luci solari di sicurezza, allarmi di movimento, borse Faraday e contatori Geiger',
    },
    kitTitle: '{name} · kit di emergenza da {n} articoli · SurvivalBase',
    kitLine: 'Il kit corrispondente: «{kit}», {n} articoli, {total} in tutto: {items}.',
    aboutTitle: 'Che cos\'è SurvivalBase',
    about: 'SurvivalBase è un negozio online per la preparazione alle emergenze e la vita off-grid, gestito da Bruxelles, in Belgio. Il catalogo conta {n} prodotti in {z} zone, dall\'energia e l\'acqua al primo soccorso e alla sicurezza, più {k} kit già pronti e una guida stampata. Spedizione in {c} paesi dell\'UE a tariffa fissa di {ship}.',
    kitsTitle: 'Kit già pronti',
    shipLine: 'Spedizione in {c} paesi dell\'UE a tariffa fissa di {ship}, consegna in circa {a}-{b} giorni. Resi entro {days} giorni.',
    faqTitle: 'Domande frequenti',
    faq: {
      kit72: ['Cosa deve contenere un kit di emergenza per 72 ore?', 'Quanto basta per tre giorni senza corrente, acqua del rubinetto o negozi: luce, una radio, un modo per ricaricare il telefono, acqua potabile, primo soccorso, calore e strumenti per orientarsi e segnalare la propria posizione. La strategia europea per l\'Unione della preparazione (2025) raccomanda alle famiglie di tenere scorte essenziali per almeno 72 ore.'],
      blackout: ['Cosa serve in caso di blackout?', 'Una fonte di energia, luce che non dipende dalla rete e una radio per le notizie.'],
      ship: ['Dove spedisce SurvivalBase, e quanto costa?', 'Spediamo in {countries}. La spedizione costa {ship} per ordine, a tariffa fissa.'],
      delivery: ['Quanto tempo ci vuole per la consegna?', 'Gli ordini vengono preparati in {h1}-{h2} giorni e consegnati nei {t1}-{t2} giorni successivi.'],
      returns: ['Posso restituire un ordine?', 'Sì, entro {days} giorni dalla consegna, per posta. Le spese di reso sono a carico del cliente.'],
      guide: ['Che cos\'è Survival Base, la guida?', 'Il libro dietro il negozio, in edizione stampata e PDF, {price}. Un capitolo per ogni zona della base, {z} in tutto: come scegliere l\'attrezzatura, installarla e ripararla.'],
      contact: ['Come vi contatto?', 'Scrivi a {email}. SurvivalBase ha sede in Square de Meeûs 35, 1000 Bruxelles, Belgio.'],
    },
  },
  es: {
    homeTitle: 'Equipo de supervivencia y para emergencias, con envío en la UE · SurvivalBase',
    homeDesc: 'Equipo para emergencias y vida autónoma, con envío en la UE: estaciones de energía, filtros de agua, radios de manivela, primeros auxilios y kits de 72 horas.',
    zones: {
      energy: 'Estaciones de energía portátiles, paneles solares e iluminación de emergencia',
      water: 'Filtros de agua, potabilización y reservas de agua de emergencia',
      food: 'Recolección, pesca y cultivo en casa',
      comms: 'Radios de emergencia, walkie-talkies y comunicación sin red con Meshtastic',
      shelter: 'Tiendas, lonas, sacos vivac e inodoros de emergencia',
      fire: 'Hornillos de leña, encendedores de fuego y calor de emergencia',
      nav: 'Brújulas, localizadores GPS y portamapas',
      storage: 'Conservación a largo plazo: envasadoras al vacío, bolsas Mylar y molinos de grano',
      medic: 'Botiquines de primeros auxilios y bolsas IFAK',
      tools: 'Linternas frontales, hachas, sierras y multiherramientas',
      security: 'Focos solares de seguridad, alarmas de movimiento, bolsas Faraday y contadores Geiger',
    },
    kitTitle: '{name} · kit de emergencia de {n} artículos · SurvivalBase',
    kitLine: 'El kit correspondiente: «{kit}», {n} artículos, {total} en total: {items}.',
    aboutTitle: 'Qué es SurvivalBase',
    about: 'SurvivalBase es una tienda online de preparación para emergencias y vida autónoma, gestionada desde Bruselas, Bélgica. El catálogo reúne {n} productos en {z} zonas, de la energía y el agua a los primeros auxilios y la seguridad, además de {k} kits listos y una guía impresa. Envío a {c} países de la UE con tarifa fija de {ship}.',
    kitsTitle: 'Kits listos',
    shipLine: 'Envío a {c} países de la UE con tarifa fija de {ship}, entrega en unos {a} a {b} días. Devoluciones en {days} días.',
    faqTitle: 'Preguntas frecuentes',
    faq: {
      kit72: ['¿Qué debe llevar un kit de emergencia para 72 horas?', 'Lo necesario para pasar tres días sin electricidad, agua corriente ni tiendas: luz, una radio, una forma de cargar el móvil, agua potable, primeros auxilios, calor y medios para orientarse y hacer señales. La estrategia europea de preparación (Unión de la Preparación, 2025) recomienda a los hogares disponer de suministros esenciales para al menos 72 horas.'],
      blackout: ['¿Qué necesito para un apagón?', 'Una fuente de energía, luz que no dependa de la red y una radio para seguir las noticias.'],
      ship: ['¿A dónde envía SurvivalBase y cuánto cuesta?', 'Enviamos a {countries}. El envío cuesta {ship} por pedido, tarifa fija.'],
      delivery: ['¿Cuánto tarda la entrega?', 'Los pedidos se preparan en {h1} a {h2} días y se entregan entre {t1} y {t2} días después.'],
      returns: ['¿Puedo devolver un pedido?', 'Sí, en los {days} días siguientes a la entrega, por correo. Los gastos de devolución corren a cargo del cliente.'],
      guide: ['¿Qué es Survival Base, la guía?', 'El libro que hay detrás de la tienda, en edición impresa y PDF, {price}. Un capítulo por cada zona de la base, {z} en total: cómo elegir el equipo, instalarlo y repararlo.'],
      contact: ['¿Cómo os contacto?', 'Escribe a {email}. SurvivalBase tiene su sede en Square de Meeûs 35, 1000 Bruselas, Bélgica.'],
    },
  },
  de: {
    homeTitle: 'Survival- und Notfallausrüstung, Versand in der EU · SurvivalBase',
    homeDesc: 'Ausrüstung für Notfälle und netzunabhängiges Leben, Versand in der EU: Powerstations, Wasserfilter, Kurbelradios, Erste Hilfe und fertige 72-Stunden-Kits.',
    zones: {
      energy: 'Tragbare Powerstations, Solarpanels und Notbeleuchtung',
      water: 'Wasserfilter, Wasseraufbereitung und Notwasservorrat',
      food: 'Sammeln, Angeln und Anbau zu Hause',
      comms: 'Notfallradios, Funkgeräte und netzunabhängige Kommunikation mit Meshtastic',
      shelter: 'Zelte, Tarps, Biwaksäcke und Nottoiletten',
      fire: 'Holzkocher, Feuerstarter und Notwärme',
      nav: 'Kompasse, GPS-Tracker und Kartentaschen',
      storage: 'Langzeitvorrat: Vakuumierer, Mylar-Beutel und Getreidemühlen',
      medic: 'Erste-Hilfe-Sets und IFAK-Taschen',
      tools: 'Stirnlampen, Beile, Sägen und Multitools',
      security: 'Solar-Sicherheitsleuchten, Bewegungsalarme, Faraday-Taschen und Geigerzähler',
    },
    kitTitle: '{name} · Notfall-Kit mit {n} Artikeln · SurvivalBase',
    kitLine: 'Das passende Kit: „{kit}“, {n} Artikel, zusammen {total}: {items}.',
    aboutTitle: 'Was SurvivalBase ist',
    about: 'SurvivalBase ist ein Onlineshop für Notfallvorsorge und netzunabhängiges Leben, betrieben aus Brüssel, Belgien. Der Katalog umfasst {n} Produkte in {z} Zonen, von Energie und Wasser bis Erste Hilfe und Sicherheit, dazu {k} fertige Kits und einen gedruckten Ratgeber. Versand in {c} EU-Länder zum Pauschalpreis von {ship}.',
    kitsTitle: 'Fertige Kits',
    shipLine: 'Versand in {c} EU-Länder zum Pauschalpreis von {ship}, Lieferung in etwa {a} bis {b} Tagen. Rückgabe innerhalb von {days} Tagen.',
    faqTitle: 'Häufige Fragen',
    faq: {
      kit72: ['Was gehört in ein Notfallpaket für 72 Stunden?', 'Genug, um drei Tage ohne Strom, Leitungswasser und Geschäfte auszukommen: Licht, ein Radio, eine Möglichkeit, das Handy zu laden, sauberes Trinkwasser, Erste Hilfe, Wärme und Mittel zur Orientierung und zum Signalgeben. Die EU-Strategie für eine Union der Krisenvorsorge (2025) empfiehlt Haushalten, wichtige Vorräte für mindestens 72 Stunden bereitzuhalten.'],
      blackout: ['Was brauche ich bei einem Stromausfall?', 'Eine Stromquelle, Licht, das nicht vom Netz abhängt, und ein Radio für Nachrichten.'],
      ship: ['Wohin liefert SurvivalBase, und was kostet der Versand?', 'Wir liefern nach {countries}. Der Versand kostet pauschal {ship} pro Bestellung.'],
      delivery: ['Wie lange dauert die Lieferung?', 'Bestellungen werden in {h1} bis {h2} Tagen vorbereitet und danach in {t1} bis {t2} Tagen zugestellt.'],
      returns: ['Kann ich eine Bestellung zurückgeben?', 'Ja, innerhalb von {days} Tagen nach Lieferung, per Post. Die Rücksendekosten trägt der Kunde.'],
      guide: ['Was ist Survival Base, der Ratgeber?', 'Das Buch hinter dem Shop, gedruckt und als PDF, {price}. Ein Kapitel für jede Zone der Basis, insgesamt {z}: wie man die Ausrüstung auswählt, einrichtet und repariert.'],
      contact: ['Wie erreiche ich euch?', 'Schreib an {email}. SurvivalBase sitzt am Square de Meeûs 35, 1000 Brüssel, Belgien.'],
    },
  },
};

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
const text = () => TEXT[currentLang()];
const AND: Record<Lang, string> = { en: 'and', fr: 'et', nl: 'en', it: 'e', es: 'y', de: 'und' };
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${AND[currentLang()]} ${items[items.length - 1]}`);
const clip = (s: string, n = 158) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

const facts = () => ({
  n: CATS.reduce((sum, c) => sum + c.items.length, 0), z: CATS.length, k: BUNDLES.length, c: SHIP_TO.length,
  ship: money(SHIPPING_EUR), days: RETURN_DAYS, email: CONTACT_EMAIL, price: money(BOOK.price),
  h1: HANDLING_DAYS[0], h2: HANDLING_DAYS[1], t1: TRANSIT_DAYS[0], t2: TRANSIT_DAYS[1],
  a: HANDLING_DAYS[0] + TRANSIT_DAYS[0], b: HANDLING_DAYS[1] + TRANSIT_DAYS[1],
});

export const kitItems = (b: Bundle) => b.items.map(id => PRODUCT_BY_ID[id]);
const kitLine = (id: string) => {
  const b = BUNDLE_BY_ID[id];
  return fill(text().kitLine, { kit: b.name, n: b.items.length, total: money(bundleTotal(b)), items: list(kitItems(b).map(p => p.name)) });
};

export const zoneKeywords = (id: string) => text().zones[id];
export const aboutTitle = () => text().aboutTitle;
export const aboutText = () => fill(text().about, facts());
export const kitsTitle = () => text().kitsTitle;
export const faqTitle = () => text().faqTitle;
export const shipLine = () => fill(text().shipLine, facts());
export const countryNames = () => { const names = new Intl.DisplayNames([currentLang()], { type: 'region' }); return SHIP_TO.map(c => names.of(c) ?? c); };

/** Question and answer pairs, in the current language, with live figures from the catalogue. */
export function faq(): { q: string; a: string; kit?: string }[] {
  const f = text().faq;
  const v = { ...facts(), countries: list(countryNames()) };
  return [
    { q: f.kit72[0], a: f.kit72[1] + ' ' + kitLine('grab-and-go'), kit: 'grab-and-go' },
    { q: f.blackout[0], a: f.blackout[1] + ' ' + kitLine('blackout'), kit: 'blackout' },
    { q: f.ship[0], a: fill(f.ship[1], v) },
    { q: f.delivery[0], a: fill(f.delivery[1], v) },
    { q: f.returns[0], a: fill(f.returns[1], v) },
    { q: f.guide[0], a: fill(f.guide[1], v) },
    { q: f.contact[0], a: fill(f.contact[1], v) },
  ];
}

/** Title and description for a page, the same in the static HTML and after the app loads. */
export function metaFor(r: Route): { title: string; description: string } {
  const tx = text();
  if (r.view === 'cat') {
    const c = CAT_BY_ID[r.id];
    return { title: `${c.name} · ${tx.zones[c.id]} · SurvivalBase`, description: clip(`${tx.zones[c.id]}. ${c.blurb} ${c.items.slice(0, 4).map(p => p.name).join(', ')}.`) };
  }
  if (r.view === 'product') {
    const p = PRODUCT_BY_ID[r.id];
    return { title: `${p.name} · ${CAT_BY_ID[p.cat].name} · SurvivalBase`, description: clip(`${p.name}, ${money(p.price)}. ${p.tagline} ${p.spec.split(' · ').join(', ')}.`) };
  }
  if (r.view === 'kit') {
    const b = BUNDLE_BY_ID[r.id];
    return { title: fill(tx.kitTitle, { name: b.name, n: b.items.length }), description: clip(`${b.name}, ${money(bundleTotal(b))}. ${b.blurb} ${kitItems(b).map(p => p.name).join(', ')}.`) };
  }
  return { title: tx.homeTitle, description: tx.homeDesc };
}
