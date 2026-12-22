// Aggiornamenti dell'app (dalla 1.0.4).
// - Configurazione remota `app-config.json` pubblicata su GitHub Pages accanto alla guida (public/app-config.json):
//     { "minVersion": "1.0.3", "latestVersion": "1.0.4" }
//   Le versioni sotto `minVersion` mostrano un avviso bloccante: serve per chiudere in fretta una versione con
//   problemi (es. norme AdMob), senza dover aspettare che gli utenti aggiornino da soli.
// - Google Play: aggiornamento in-app ufficiale (Play In-App Updates) quando disponibile.
// - App Store: il plugin legge la versione pubblicata; altrimenti si apre la scheda dello store.
import { AppUpdate, AppUpdateAvailability } from '@capawesome/capacitor-app-update';
import { EPG_URL, isNative, platform, STORE_URLS } from './platform';
import { load, save } from './storage';

const CONFIG_URL = `${EPG_URL.replace(/\/epg\/?$/, '')}/app-config.json`;
const DISMISSED_KEY = 'update:dismissed'; // ultima versione per cui l'utente ha scelto "Più tardi"
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.4';

/** Confronto "1.0.10" > "1.0.9". */
export function compareVersions(a, b) {
  const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

async function fetchConfig() {
  try {
    const res = await fetch(CONFIG_URL, { cache: 'no-cache' });
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}

/**
 * Controlla se c'è un aggiornamento.
 * @returns {Promise<null | { required: boolean, version: string }>}
 */
export async function checkForUpdate() {
  if (!isNative) return null;
  const [config, info] = await Promise.all([
    fetchConfig(),
    AppUpdate.getAppUpdateInfo().catch(() => null),
  ]);
  const current = info?.currentVersionName || APP_VERSION;
  const storeVersion = info?.availableVersionName;
  const available = info?.updateAvailability === AppUpdateAvailability.UPDATE_AVAILABLE
    || (storeVersion && compareVersions(storeVersion, current) > 0);
  const latest = [storeVersion, config.latestVersion].filter(Boolean).sort(compareVersions).at(-1);

  if (config.minVersion && compareVersions(current, config.minVersion) < 0) {
    return { required: true, version: latest || config.minVersion };
  }
  // Avviso facoltativo solo se lo store conferma che c'è davvero una versione nuova da scaricare.
  if (!available) return null;
  const version = storeVersion || latest || 'new';
  if (load(DISMISSED_KEY, null) === version) return null;
  return { required: false, version };
}

export function dismissUpdate(version) {
  save(DISMISSED_KEY, version);
}

/** Avvia l'aggiornamento: in-app su Android quando possibile, altrimenti la scheda dello store. */
export async function startUpdate() {
  if (platform === 'android') {
    try {
      const info = await AppUpdate.getAppUpdateInfo();
      if (info.immediateUpdateAllowed) {
        await AppUpdate.performImmediateUpdate();
        return;
      }
    } catch {
      // Play Store non disponibile (es. installazione da APK): si apre la scheda
    }
  }
  try {
    const appleId = STORE_URLS.ios.match(/id(\d+)/)?.[1];
    await AppUpdate.openAppStore(platform === 'ios' && appleId ? { appId: appleId } : {});
  } catch {
    window.open(platform === 'android' ? STORE_URLS.android : STORE_URLS.ios, '_blank');
  }
}
