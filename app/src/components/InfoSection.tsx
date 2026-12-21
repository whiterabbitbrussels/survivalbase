import { BUNDLES, bundleTotal, money } from '../data';
import { aboutText, aboutTitle, faq, faqTitle, kitsTitle } from '../seo';
import { t } from '../i18n';
import { Link } from './Link';

const H2 = { margin: 0, fontFamily: 'var(--display)', fontWeight: 800, fontSize: 30, borderBottom: '2px solid var(--ink)', paddingBottom: 8 } as const;

/** Plain facts under the scene: what the shop is, the kits and the questions people ask. Same text the static pages carry. */
export function InfoSection({ onOpenKit }: { onOpenKit: (id: string) => void }) {
  return (
    <section className="info">
      <div className="info-block">
        <h2 style={H2}>{aboutTitle()}</h2>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5, maxWidth: 760, textWrap: 'pretty' }}>{aboutText()}</p>
      </div>

      <div className="info-block">
        <h2 style={H2}>{kitsTitle()}</h2>
        <ul className="kitlist">
          {BUNDLES.map(b => (
            <li key={b.id}>
              <Link to={{ view: 'kit', id: b.id }} onGo={() => onOpenKit(b.id)} className="kitlink">
                <span style={{ fontWeight: 700 }}>{b.name}</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{t('kit.items', { n: b.items.length })} · {money(bundleTotal(b))}</span>
                <span style={{ fontSize: 14, lineHeight: 1.4, color: 'var(--muted)' }}>{b.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="info-block">
        <h2 style={H2}>{faqTitle()}</h2>
        <div>
          {faq().map(f => (
            <details key={f.q} className="faq">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
