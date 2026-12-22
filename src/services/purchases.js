// Acquisto "CineGuide Pro" (non consumabile, 2,99 €) tramite cordova-plugin-purchase
// (StoreKit su iOS, Google Play Billing su Android). Nessun server: lo stato "posseduto"
// arriva dallo store e viene ripristinato con "Ripristina acquisti".
import { isNative, platform } from './platform';
import { trackPurchase } from './referral';

export const PRO_PRODUCT_ID = 'com.ikonet.cineguide.pro';

// App del Microsoft Store (PWA): Pro = add-on Durable acquistato con la Digital Goods API di Edge.
// Nel browser normale getDigitalGoodsService non esiste e il Pro non è acquistabile.
export const MS_PRO_SKU = 'cineguide_pro';
const MS_BILLING = 'https://store.microsoft.com/billing';
const msStore = !isNative && typeof window !== 'undefined' && typeof window.getDigitalGoodsService === 'function';
/** true se in questa installazione si può comprare il Pro (iOS, Android, Microsoft Store). */
export const purchasesSupported = isNative || msStore;

let store = null;
// Vero solo tra "Acquista" e la conferma dello store: i ripristini non contano come nuovi acquisti
let buying = false;
let listeners = new Set();
let state = { ready: false, owned: false, price: null, busy: false, error: null };

function emit(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn(state));
}

export function subscribePurchases(fn) {
  listeners.add(fn);
  fn(state);
  return () => listeners.delete(fn);
}

function waitForPlugin() {
  return new Promise((resolve) => {
    if (window.CdvPurchase) return resolve(window.CdvPurchase);
    document.addEventListener('deviceready', () => resolve(window.CdvPurchase), { once: true });
    setTimeout(() => resolve(window.CdvPurchase), 8000);
  });
}

function refreshFromStore() {
  const product = store?.get(PRO_PRODUCT_ID);
  emit({
    ready: true,
    owned: Boolean(product && (store.owned({ id: PRO_PRODUCT_ID, platform: product.platform }) || product.owned)),
    price: product?.pricing?.price || null,
  });
}

async function msService() {
  return window.getDigitalGoodsService(MS_BILLING);
}

async function msOwned() {
  const list = await (await msService()).listPurchases();
  return list.some((p) => p.itemId === MS_PRO_SKU);
}

async function msRefresh() {
  try {
    const service = await msService();
    const [details, owned] = await Promise.all([service.getDetails([MS_PRO_SKU]), msOwned()]);
    const it = details?.[0];
    const price = it?.price
      ? new Intl.NumberFormat(undefined, { style: 'currency', currency: it.price.currency }).format(Number(it.price.value))
      : null;
    emit({ ready: true, owned, price, error: it ? null : 'unavailable' });
  } catch (err) {
    emit({ ready: true, error: err?.message || String(err) });
  }
}

let msStarted = false;
export async function initPurchases() {
  if (msStore) {
    if (msStarted) return;
    msStarted = true;
    await msRefresh();
    return;
  }
  if (!isNative || store) return;
  const Cdv = await waitForPlugin();
  if (!Cdv) {
    emit({ ready: true, error: 'unavailable' });
    return;
  }
  store = Cdv.store;
  const storePlatform = platform === 'ios' ? Cdv.Platform.APPLE_APPSTORE : Cdv.Platform.GOOGLE_PLAY;
  store.register([{ id: PRO_PRODUCT_ID, type: Cdv.ProductType.NON_CONSUMABLE, platform: storePlatform }]);
  store
    .when()
    .productUpdated(refreshFromStore)
    .approved((tx) => {
      if (buying) {
        buying = false;
        trackPurchase();
      }
      tx.finish();
    })
    .finished(() => {
      refreshFromStore();
      emit({ busy: false });
    })
    .receiptUpdated(refreshFromStore);
  store.error((err) => emit({ busy: false, error: err?.message || String(err) }));
  try {
    await store.initialize([storePlatform]);
  } catch (err) {
    emit({ error: err?.message || String(err) });
  }
  refreshFromStore();
}

async function msBuy() {
  emit({ busy: true, error: null });
  const methods = [{ supportedMethods: MS_BILLING, data: { sku: MS_PRO_SKU } }];
  let request;
  try {
    request = new PaymentRequest(methods);
  } catch {
    request = new PaymentRequest(methods, { total: { label: 'Total', amount: { currency: 'EUR', value: '0' } } });
  }
  try {
    const response = await request.show();
    if (response.complete) await response.complete('success');
  } catch (err) {
    emit({ busy: false, error: err?.name === 'AbortError' ? null : err?.message || String(err) });
    return;
  }
  await msRefresh();
  emit({ busy: false });
}

export async function buyPro() {
  if (msStore) return msBuy();
  const offer = store?.get(PRO_PRODUCT_ID)?.getOffer();
  if (!offer) {
    emit({ error: 'unavailable' });
    return;
  }
  emit({ busy: true, error: null });
  buying = true;
  const result = await offer.order();
  // result definito = errore o annullamento da parte dell'utente
  if (result) {
    buying = false;
    emit({ busy: false, error: result.code === window.CdvPurchase?.ErrorCode?.PAYMENT_CANCELLED ? null : result.message });
  }
}

export async function restorePro() {
  if (msStore) {
    emit({ busy: true, error: null });
    await msRefresh();
    emit({ busy: false });
    return;
  }
  if (!store) return;
  emit({ busy: true, error: null });
  try {
    await store.restorePurchases();
  } finally {
    refreshFromStore();
    emit({ busy: false });
  }
}
