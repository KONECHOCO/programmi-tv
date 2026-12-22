import { Download } from 'lucide-react';
import { Sheet } from './ui';

/** Avviso di nuova versione. `required`: la versione installata non è più supportata (non si può chiudere). */
export default function UpdateSheet({ t, update, onUpdate, onLater }) {
  const { required } = update;
  return (
    <Sheet title={t(required ? 'updateRequiredTitle' : 'updateTitle')} onClose={required ? () => {} : onLater}>
      <div className="flex flex-col items-center text-center gap-4 pt-2">
        <div className="w-14 h-14 rounded-2xl bg-accent/15 text-accent flex items-center justify-center">
          <Download className="w-7 h-7" />
        </div>
        <p className="text-sm text-muted max-w-xs">{t(required ? 'updateRequiredText' : 'updateText')}</p>
        <button onClick={onUpdate} className="w-full py-3.5 rounded-2xl bg-accent text-accent-fg font-bold active:opacity-80">
          {t('updateNow')}
        </button>
        {!required && (
          <button onClick={onLater} className="w-full py-2 text-sm font-semibold text-muted">
            {t('later')}
          </button>
        )}
      </div>
    </Sheet>
  );
}
