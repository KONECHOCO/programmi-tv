// Screenshot desktop 1920x1080 per la scheda Microsoft Store, dalla versione web pubblicata.
// Uso: node store/microsoft/capture_screenshots.cjs [lingue...]   (Playwright dal progetto DocuMaster)
// Schermate: ora in onda, stasera, guida, scheda programma, Pro (prezzo dell'add-on simulato).
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT || 'C:/Users/rebic/Desktop/master/PDF/node_modules/playwright');

const URL = 'https://konechoco.github.io/programmi-tv/';
const OUT = path.join(__dirname, 'screenshots');
const LOCALES = { it: 'it-IT', en: 'en-US', fr: 'fr-FR', es: 'es-ES', de: 'de-DE', pt: 'pt-BR', nl: 'nl-NL', ja: 'ja-JP' };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LOCALES);
  const browser = await chromium.launch();
  for (const lang of wanted) {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, locale: LOCALES[lang], colorScheme: 'dark' });
    await ctx.addInitScript(() => {
      // Senza banner (Pro attivo) tranne nell'ultima schermata, dove il Pro mostra il prezzo dell'add-on.
      if (!sessionStorage.getItem('shot-free')) localStorage.setItem('cineguide:pro', 'true');
      window.getDigitalGoodsService = async () => ({
        getDetails: async () => [{ itemId: 'cineguide_pro', title: 'CineGuide Pro', description: '', price: { currency: 'EUR', value: '2.99' } }],
        listPurchases: async () => [],
      });
    });
    await ctx.route(/ad\.html/, (r) => r.abort());
    const page = await ctx.newPage();
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${lang}-${n}.png`) });
    const tab = async (i) => { await page.locator('nav button').nth(i).click(); await page.waitForTimeout(3500); };

    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(5000);
    await shot(1); // ora in onda
    await tab(1);
    await shot(2); // stasera
    await page.locator('main button').filter({ hasText: /\d{1,2}[:.]\d{2}/ }).first().click().catch(() => {});
    await page.waitForTimeout(2500);
    await shot(3); // scheda programma
    await page.keyboard.press('Escape');
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    await tab(2);
    await shot(4); // guida

    // Versione gratuita: apri il Pro
    await page.evaluate(() => { sessionStorage.setItem('shot-free', '1'); localStorage.setItem('cineguide:pro', 'false'); });
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(4000);
    await page.locator('header button').filter({ hasText: /Pro/ }).first().click();
    await page.waitForTimeout(2500);
    await shot(5);
    await ctx.close();
    console.log('ok', lang);
  }
  await browser.close();
})();
