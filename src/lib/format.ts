/**
 * Formatação pura (sem estado, sem rede) de valores meteorológicos
 * em português europeu.
 *
 * Nota sobre fusos: a Open-Meteo, com timezone=auto, devolve horas
 * locais do local pesquisado em ISO sem offset ("2026-12-19T14:00").
 * Essas horas já são a hora certa nesse local, por isso são lidas
 * diretamente da cadeia em vez de passarem por `new Date()`, que as
 * interpretaria no fuso do navegador e deslocaria a hora mostrada.
 */

const MISSING = '-';

function round(value: number): number {
  const rounded = Math.round(value);
  // Evita "-0°" para valores como -0.4.
  return rounded === 0 ? 0 : rounded;
}

/** 21.6 -> "22°"; null/NaN -> "-". */
export function formatTemperature(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return MISSING;
  return `${round(value)}°`;
}

/** 21.6 -> "22 °C". */
export function formatTemperatureWithUnit(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return MISSING;
  return `${round(value)} °C`;
}

/** 12.4 -> "12 km/h". */
export function formatWindSpeed(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return MISSING;
  return `${round(value)} km/h`;
}

/** 63.5 -> "64%". */
export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return MISSING;
  return `${round(value)}%`;
}

export type FormatLang = 'pt' | 'en';

const CARDINALS: Record<FormatLang, readonly string[]> = {
  pt: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
  en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
};

/**
 * Direção do vento em graus (de onde sopra) -> ponto cardeal pt-PT.
 * 0/360 -> "N", 90 -> "E", 225 -> "SO". Aceita valores fora de [0, 360).
 */
export function windCardinal(
  degrees: number | null | undefined,
  lang: FormatLang = 'pt',
): string {
  if (degrees === null || degrees === undefined || !Number.isFinite(degrees)) return MISSING;
  const normalized = ((degrees % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return CARDINALS[lang][index] ?? MISSING;
}

const LOCAL_TIME = /T(\d{2}):(\d{2})/;

/** "2026-12-19T14:05" -> "14:05" (hora local do local pesquisado). */
export function formatHour(isoLocal: string | null | undefined): string {
  if (!isoLocal) return MISSING;
  const match = LOCAL_TIME.exec(isoLocal);
  if (!match) return MISSING;
  return `${match[1]}:${match[2]}`;
}

const LOCAL_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

// Nomes pt-PT escritos à mão em vez de Intl.DateTimeFormat: o formato
// curto do Intl varia entre ambientes ("sábado, 19/12" no Node,
// "sáb., 19 de dez." noutros), e o painel quer um rótulo curto e estável.
const WEEKDAYS_SHORT: Record<FormatLang, readonly string[]> = {
  pt: ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};
const WEEKDAYS_LONG: Record<FormatLang, readonly string[]> = {
  pt: [
    'domingo',
    'segunda-feira',
    'terça-feira',
    'quarta-feira',
    'quinta-feira',
    'sexta-feira',
    'sábado',
  ],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};
const MONTHS_SHORT: Record<FormatLang, readonly string[]> = {
  pt: ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

function parseLocalDate(isoDate: string | null | undefined): Date | null {
  if (!isoDate) return null;
  const match = LOCAL_DATE.exec(isoDate);
  if (!match) return null;
  const [, year, month, day] = match;
  // Construída em UTC para o dia da semana ser o da data indicada,
  // independentemente do fuso do navegador.
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
}

/** "2026-12-19" -> "sáb. 19 dez." */
export function formatDay(
  isoDate: string | null | undefined,
  lang: FormatLang = 'pt',
): string {
  const date = parseLocalDate(isoDate);
  if (!date) return MISSING;
  const weekday = WEEKDAYS_SHORT[lang][date.getUTCDay()];
  const month = MONTHS_SHORT[lang][date.getUTCMonth()];
  return `${weekday} ${date.getUTCDate()} ${month}`;
}

/** "2026-12-19" -> "sábado". */
export function formatWeekday(
  isoDate: string | null | undefined,
  lang: FormatLang = 'pt',
): string {
  const date = parseLocalDate(isoDate);
  if (!date) return MISSING;
  return WEEKDAYS_LONG[lang][date.getUTCDay()] ?? MISSING;
}

/** "2026-12-19T14:15" -> "sábado, 14:15". */
export function formatLocalDateTime(
  isoLocal: string | null | undefined,
  lang: FormatLang = 'pt',
): string {
  if (!isoLocal) return MISSING;
  const weekday = formatWeekday(isoLocal, lang);
  const hour = formatHour(isoLocal);
  if (weekday === MISSING || hour === MISSING) return MISSING;
  return `${weekday}, ${hour}`;
}
