import { bundleTotal, money, type Bundle, type Product } from '../data';
import { ProductCard } from '../components/ProductCard';
import { Link } from '../components/Link';
import { kitItems, kitsTitle, shipLine } from '../seo';
import { t } from '../i18n';

interface Props {
  kit: Bundle;
  onHome: () => void;
  onOpenProduct: (pid: string) => void;
  onAdd: (p: Product) => void;
}

/** One kit on its own address: what is in it, what it costs, one button to add it all. */
export function KitPage({ kit, onHome, onOpenProduct, onAdd }: Props) {
  const items = kitItems(kit);
  return (
    <main style={{ flex: 1, maxWidth: 1240, width: '100%', boxSizing: 'border-box', margin: '0 auto', padding: '24px 24px 64px', display: 'flex', flexDirection: 'column', gap: 32 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontFamily: 'var(--mono)', fontSize: 13 }}>
        <Link to={{ view: 'home' }} onGo={onHome} className="link-btn">{t('nav.base')}</Link><span>/</span><span>{kitsTitle().toUpperCase()}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 13, letterSpacing: '.06em' }}>{t('kit.items', { n: items.length })}</div>
        <h1 style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 900, fontSize: 'clamp(48px,7vw,96px)', lineHeight: 0.88, textWrap: 'balance' }}>{kit.name}</h1>
        <p style={{ margin: 0, fontSize: 18, lineHeight: 1.45, maxWidth: 560, textWrap: 'pretty' }}>{kit.blurb}</p>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <button onClick={() => items.forEach(onAdd)} className="btn btn-orange btn-shadow btn-press" style={{ padding: '12px 16px', fontSize: 15 }}>{t('kit.add', { price: money(bundleTotal(kit)) })}</button>
        </div>
        <p style={{ margin: 0, fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.5, maxWidth: 640 }}>{shipLine()}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 20 }}>
        {items.map(p => <ProductCard key={p.id} product={p} onOpen={() => onOpenProduct(p.id)} onAdd={() => onAdd(p)} />)}
      </div>
    </main>
  );
}
