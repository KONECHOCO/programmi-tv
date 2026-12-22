// Banner Adsterra della versione web e dell'app Microsoft Store (come StreamTrack): solo banner,
// niente popunder o social bar. Nelle app iOS/Android c'è AdMob (services/ads.js).
const UNITS = {
  wide: { key: '1ecb2b976322ab61548292237fc1b12d', width: 728, height: 90 },
  small: { key: 'eb85c7113b36ef0d8060127f5e35b0f2', width: 320, height: 50 },
};

export function webAdUnit() {
  return window.innerWidth >= 760 ? UNITS.wide : UNITS.small;
}

/** Banner fisso in basso, sotto la barra delle schede (che si sposta sopra di lui). */
export default function WebAdBanner({ unit }) {
  return (
    <div
      className="fixed left-0 right-0 z-40 flex justify-center items-center bg-bg border-t border-line overflow-hidden"
      style={{ bottom: 'var(--safe-bottom)', height: unit.height }}
    >
      <iframe
        key={unit.key}
        title="Ad"
        src={`./ad.html?k=${unit.key}`}
        scrolling="no"
        style={{ border: 0, width: unit.width, height: unit.height, maxWidth: '100%' }}
      />
    </div>
  );
}
