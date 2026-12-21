import { CATS } from '../data';
import { t } from '../i18n';
import { Scene, type SceneProps } from '../components/Scene';
import { InfoSection } from '../components/InfoSection';
import { hrefFor } from '../routes';

export function HomePage(props: SceneProps & { onOpenKit: (id: string) => void }) {
  const zones = CATS.map(c => ({ id: c.id, label: c.name })).concat([{ id: 'library', label: t('home.guide') }, { id: 'stash', label: t('home.stash') }]);
  return (
    <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', padding: '22px 24px 16px', maxWidth: 1600, width: '100%', boxSizing: 'border-box', margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.08em' }}>
            {props.night ? t('home.gridOff') : t('home.gridOn')}
          </div>
          <h1 style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 900, fontSize: 'clamp(38px,5vw,64px)', lineHeight: 0.92, letterSpacing: '.01em', textWrap: 'balance' }}>
            {t('home.h1')}
          </h1>
        </div>
        <p style={{ margin: 0, maxWidth: 340, fontSize: 15, lineHeight: 1.45, textWrap: 'pretty' }}>
          {t('home.intro')}
        </p>
      </div>

      <Scene {...props} />

      <div className="quickmap" style={{ maxWidth: 1600, width: '100%', boxSizing: 'border-box', margin: '0 auto', padding: '18px 24px 40px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.08em' }}>{t('home.quickMap')}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {zones.map(z => (z.id === 'library' || z.id === 'stash')
            ? <button key={z.id} onClick={() => props.onZone(z.id)} className="chip">{z.label}</button>
            : <a key={z.id} href={hrefFor({ view: 'cat', id: z.id })} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); props.onZone(z.id); }} className="chip">{z.label}</a>)}
        </div>
      </div>

      <InfoSection onOpenKit={props.onOpenKit} />
    </main>
  );
}
