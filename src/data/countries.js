// Paesi supportati. Condiviso tra l'app e lo script EPG (scripts/epg/build-epg.mjs).
// `sources`: feed XMLTV giornalieri (epgshare01.online), `tz`: fuso orario usato per dividere i giorni.
const EPGSHARE = 'https://epgshare01.online/epgshare01/epg_ripper_';

export const COUNTRIES = [
  { code: 'IT', flag: '🇮🇹', name: 'Italia', lang: 'it', tz: 'Europe/Rome', sources: [`${EPGSHARE}IT1.xml.gz`] },
  { code: 'GB', flag: '🇬🇧', name: 'United Kingdom', lang: 'en', tz: 'Europe/London', sources: [`${EPGSHARE}UK1.xml.gz`] },
  { code: 'IE', flag: '🇮🇪', name: 'Ireland', lang: 'en', tz: 'Europe/Dublin', sources: [`${EPGSHARE}IE1.xml.gz`] },
  { code: 'US', flag: '🇺🇸', name: 'United States', lang: 'en', tz: 'America/New_York', sources: [`${EPGSHARE}US2.xml.gz`] },
  { code: 'CA', flag: '🇨🇦', name: 'Canada', lang: 'en', tz: 'America/Toronto', sources: [`${EPGSHARE}CA2.xml.gz`] },
  { code: 'AU', flag: '🇦🇺', name: 'Australia', lang: 'en', tz: 'Australia/Sydney', sources: [`${EPGSHARE}AU1.xml.gz`] },
  { code: 'DE', flag: '🇩🇪', name: 'Deutschland', lang: 'de', tz: 'Europe/Berlin', sources: [`${EPGSHARE}DE1.xml.gz`] },
  { code: 'AT', flag: '🇦🇹', name: 'Österreich', lang: 'de', tz: 'Europe/Vienna', sources: [`${EPGSHARE}AT1.xml.gz`] },
  { code: 'CH', flag: '🇨🇭', name: 'Schweiz / Suisse', lang: 'de', tz: 'Europe/Zurich', sources: [`${EPGSHARE}CH1.xml.gz`] },
  { code: 'FR', flag: '🇫🇷', name: 'France', lang: 'fr', tz: 'Europe/Paris', sources: [`${EPGSHARE}FR1.xml.gz`] },
  { code: 'BE', flag: '🇧🇪', name: 'Belgique / België', lang: 'fr', tz: 'Europe/Brussels', sources: [`${EPGSHARE}BE2.xml.gz`] },
  { code: 'ES', flag: '🇪🇸', name: 'España', lang: 'es', tz: 'Europe/Madrid', sources: [`${EPGSHARE}ES1.xml.gz`] },
  { code: 'MX', flag: '🇲🇽', name: 'México', lang: 'es', tz: 'America/Mexico_City', sources: [`${EPGSHARE}MX1.xml.gz`] },
  { code: 'AR', flag: '🇦🇷', name: 'Argentina', lang: 'es', tz: 'America/Argentina/Buenos_Aires', sources: [`${EPGSHARE}AR1.xml.gz`] },
  { code: 'PT', flag: '🇵🇹', name: 'Portugal', lang: 'pt', tz: 'Europe/Lisbon', sources: [`${EPGSHARE}PT1.xml.gz`] },
  { code: 'BR', flag: '🇧🇷', name: 'Brasil', lang: 'pt', tz: 'America/Sao_Paulo', sources: [`${EPGSHARE}BR1.xml.gz`, `${EPGSHARE}BR2.xml.gz`] },
  { code: 'NL', flag: '🇳🇱', name: 'Nederland', lang: 'nl', tz: 'Europe/Amsterdam', sources: [`${EPGSHARE}NL1.xml.gz`] },
  // 1.0.4: nuovi paesi. `lineupOnly`: il feed contiene molti canali esteri/regionali, si mostrano solo quelli della lineup.
  { code: 'PL', flag: '🇵🇱', name: 'Polska', lang: 'en', tz: 'Europe/Warsaw', sources: [`${EPGSHARE}PL1.xml.gz`], lineupOnly: true },
  { code: 'SE', flag: '🇸🇪', name: 'Sverige', lang: 'en', tz: 'Europe/Stockholm', sources: [`${EPGSHARE}SE1.xml.gz`] },
  { code: 'DK', flag: '🇩🇰', name: 'Danmark', lang: 'en', tz: 'Europe/Copenhagen', sources: [`${EPGSHARE}DK1.xml.gz`] },
  { code: 'NO', flag: '🇳🇴', name: 'Norge', lang: 'en', tz: 'Europe/Oslo', sources: [`${EPGSHARE}NO1.xml.gz`], lineupOnly: true },
  { code: 'FI', flag: '🇫🇮', name: 'Suomi', lang: 'en', tz: 'Europe/Helsinki', sources: [`${EPGSHARE}FI1.xml.gz`] },
  { code: 'CL', flag: '🇨🇱', name: 'Chile', lang: 'es', tz: 'America/Santiago', sources: [`${EPGSHARE}CL1.xml.gz`] },
  { code: 'CO', flag: '🇨🇴', name: 'Colombia', lang: 'es', tz: 'America/Bogota', sources: [`${EPGSHARE}CO1.xml.gz`] },
  { code: 'PE', flag: '🇵🇪', name: 'Perú', lang: 'es', tz: 'America/Lima', sources: [`${EPGSHARE}PE1.xml.gz`], lineupOnly: true },
  { code: 'NZ', flag: '🇳🇿', name: 'New Zealand', lang: 'en', tz: 'Pacific/Auckland', sources: [`${EPGSHARE}NZ1.xml.gz`] },
  { code: 'ZA', flag: '🇿🇦', name: 'South Africa', lang: 'en', tz: 'Africa/Johannesburg', sources: [`${EPGSHARE}ZA1.xml.gz`] },
  { code: 'IN', flag: '🇮🇳', name: 'India', lang: 'en', tz: 'Asia/Kolkata', sources: [`${EPGSHARE}IN4.xml.gz`, `${EPGSHARE}IN1.xml.gz`], lineupOnly: true },
  { code: 'JP', flag: '🇯🇵', name: '日本', lang: 'ja', tz: 'Asia/Tokyo', sources: [`${EPGSHARE}JP2.xml.gz`], lineupOnly: true },
];

export const COUNTRY_BY_CODE = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));
