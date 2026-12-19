import { useEffect, useState } from 'react';

/**
 * i18n real PT/EN sem biblioteca: dicionários tipados (o EN tem de ter
 * exatamente as mesmas chaves do PT), idioma inicial por ?lang= na URL,
 * depois localStorage, depois pt-PT por defeito. A escolha persiste em
 * localStorage e reflete-se na URL (?lang=en / ?lang=pt) para links e
 * screenshots partilháveis.
 */

export type Lang = 'pt' | 'en';

export const LANG_STORAGE_KEY = 'painel-meteo-lang';

export function localeFor(lang: Lang): string {
  return lang === 'en' ? 'en-GB' : 'pt-PT';
}

function normalizeLang(value: string | null | undefined): Lang | null {
  if (!value) return null;
  const lower = value.toLowerCase();
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  if (lower === 'pt' || lower.startsWith('pt-')) return 'pt';
  return null;
}

/** ?lang= manda, depois o guardado, depois pt-PT. */
export function resolveLang(search: string, stored: string | null): Lang {
  const fromUrl = normalizeLang(new URLSearchParams(search).get('lang'));
  if (fromUrl) return fromUrl;
  return normalizeLang(stored) ?? 'pt';
}

function storedLang(): string | null {
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Estado do idioma + efeitos no documento: <html lang>, título, meta
 * description e persistência. A URL só é reescrita numa troca explícita,
 * para não sujar o endereço limpo de quem abre sem ?lang=.
 */
export function useLanguage(): [Lang, (next: Lang) => void] {
  const [lang, setLangState] = useState<Lang>(() =>
    resolveLang(window.location.search, storedLang()),
  );

  useEffect(() => {
    const t = messages[lang];
    document.documentElement.lang = localeFor(lang);
    document.title = t.documentTitle;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', t.metaDescription);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Sem localStorage (modo privado restrito) o idioma vive no estado.
    }
  }, [lang]);

  function setLang(next: Lang) {
    setLangState(next);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState(null, '', url);
  }

  return [lang, setLang];
}

const pt = {
  documentTitle: 'Painel Meteo - tempo agora, próximas horas e próximos dias',
  metaDescription:
    'Painel meteorológico em português europeu: condições atuais, próximas horas e próximos dias, com dados da Open-Meteo.',
  language: 'Idioma',
  skip: 'Saltar para a previsão',
  brand: 'Painel Meteo',
  tagline: 'Boletim do tempo em pt-PT: °C, km/h e a hora do local, não a do navegador.',
  statusLoading: (place: string) => `A carregar a previsão para ${place}…`,
  statusReady: (place: string) => `Previsão carregada para ${place}.`,
  loadingTitle: (place: string) => `A pedir a previsão de ${place} à Open-Meteo…`,
  loadingBody: 'Um pedido só: condições de agora, as próximas 12 horas e os próximos 7 dias.',
  errorTitle: (place: string) => `A previsão de ${place} não chegou`,
  forecastErrorFallback: 'Não foi possível carregar a previsão. Tenta novamente.',
  retry: 'Tentar outra vez',
  refresh: 'Atualizar leitura',
  readingNote: (time: string, date: string, place: string) =>
    `Leitura das ${time} de ${date}, hora local de ${place}. Valores de modelo, arredondados à unidade.`,
  footerData: 'Dados e geocodificação:',
  footerNote:
    '(CC BY 4.0). A previsão é uma estimativa de modelo - a estação mais próxima pode ler outra coisa, sobretudo no vento e na chuva.',
  footerTech: 'React + TypeScript + Vite, testes com Vitest',
  searchLabel: 'Mudar de local',
  searchPlaceholder: 'Nome da cidade - ex.: Porto',
  searching: 'A pesquisar cidades…',
  searchUnexpectedError: 'Erro inesperado na pesquisa.',
  noResultsStatus: (query: string) => `Sem resultados para "${query}". Tenta outro nome.`,
  noResultsNote: (query: string) =>
    `Sem resultados para “${query}”. Verifica a ortografia ou tenta uma cidade próxima.`,
  resultsStatus: (count: number) =>
    `${count} ${count === 1 ? 'cidade encontrada' : 'cidades encontradas'}. Usa as setas e Enter para escolher.`,
  citiesFound: 'Cidades encontradas',
  readingOf: (dateTime: string, timezone: string) =>
    `Leitura de ${dateTime} - hora local (${timezone})`,
  wmoCode: (code: number) => `cód. WMO ${code}`,
  currentTempAria: (temp: string) => `Temperatura atual: ${temp} graus Celsius`,
  conditionDetail: (isDay: boolean, min: string | null, max: string | null) =>
    `${isDay ? 'De dia' : 'De noite'} no local${min !== null && max !== null ? `, hoje entre ${min} e ${max}` : ''}`,
  feelsLike: 'Sensação térmica',
  feelsEqual: 'igual à temperatura do ar',
  feelsBelow: (diff: number) => `${diff}° abaixo da temperatura do ar`,
  feelsAbove: (diff: number) => `${diff}° acima da temperatura do ar`,
  humidity: 'Humidade relativa',
  humiditySaturated: 'ar quase saturado',
  humidityHumid: 'ar húmido',
  humidityModerate: 'ar moderado',
  humidityDry: 'ar seco',
  windAt10m: 'Vento a 10 m',
  windFrom: (cardinal: string, degrees: number) => `de ${cardinal} (${degrees}°)`,
  sunToday: 'Sol de hoje',
  sunriseSunset: 'nascer - pôr do sol',
  daylightAria: (sunrise: string, sunset: string, hours: number, minutes: number) =>
    `Nascer do sol às ${sunrise}, pôr do sol às ${sunset}: ${hours} horas e ${minutes} minutos de luz.`,
  daylightHours: (hours: number, minutes: string) => `${hours} h ${minutes} de luz`,
  dailyHeading: (days: number) => `Próximos ${days} dias`,
  dailyNote: 'mín. - máx. em °C, barra à escala da semana',
  dailyEmpty:
    'A Open-Meteo não devolveu dias para este local. Atualiza a leitura ou pesquisa outra cidade.',
  today: 'Hoje',
  sunriseSr: 'Nascer do sol ',
  sunsetSr: ', pôr do sol ',
  precipMaxSr: 'Probabilidade máxima de precipitação: ',
  rangeAria: (min: string, max: string) =>
    `Mínima de ${min} e máxima de ${max} graus Celsius`,
  weekScale: (min: string) => `escala da semana: ${min}`,
  hourlyHeading: (hours: number) => `Próximas ${hours} horas`,
  hourlyNote: 'hora local, gota = prob. de precipitação',
  hourlyEmpty:
    'A Open-Meteo não devolveu horas para este local. Atualiza a leitura ou pesquisa outra cidade.',
  curveSummary: (hours: number, min: string, max: string) =>
    `Curva de temperatura das próximas ${hours} horas: entre ${min} e ${max} graus Celsius. Os valores hora a hora estão na tabela seguinte.`,
  captionMaxMin: (max: string, min: string) => `máx. ${max}, mín. ${min} neste troço`,
  captionTemp: 'temperatura hora a hora, °C',
  now: 'Agora',
  tempAria: (temp: string) => `${temp} graus Celsius`,
  precipSr: 'Probabilidade de precipitação: ',
  summaryTemp: 'Temperatura no troço',
  summaryTempValue: (nowTemp: string, lastTemp: string, time: string, delta: string) =>
    `${nowTemp} agora, ${lastTemp} às ${time} (${delta}°)`,
  wettest: 'Precipitação mais provável',
  wettestValue: (percent: string, time: string) => `${percent} às ${time}`,
  dominant: 'Condição dominante',
  dominantValue: (label: string, count: number, total: number) =>
    `${label} em ${count} de ${total} horas`,
  apiNoConnection: 'Sem ligação ao serviço meteorológico. Verifica a tua internet.',
  apiServiceError: (status: number) =>
    `O serviço meteorológico respondeu com erro (${status}).`,
  apiIncomplete: 'A resposta do serviço meteorológico veio incompleta.',
};

export type Messages = typeof pt;

const en: Messages = {
  documentTitle: 'Weather Panel - weather now, next hours and next days',
  metaDescription:
    'Weather panel in English: current conditions, the next hours and the next days, with data from Open-Meteo.',
  language: 'Language',
  skip: 'Skip to the forecast',
  brand: 'Weather Panel',
  tagline: 'Weather bulletin in English: °C, km/h and the local time at the place, not your browser.',
  statusLoading: (place) => `Loading the forecast for ${place}…`,
  statusReady: (place) => `Forecast loaded for ${place}.`,
  loadingTitle: (place) => `Asking Open-Meteo for the forecast for ${place}…`,
  loadingBody: 'One request only: conditions now, the next 12 hours and the next 7 days.',
  errorTitle: (place) => `The forecast for ${place} did not arrive`,
  forecastErrorFallback: 'Could not load the forecast. Please try again.',
  retry: 'Try again',
  refresh: 'Refresh reading',
  readingNote: (time, date, place) =>
    `Reading taken at ${time} on ${date}, local time in ${place}. Model values, rounded to whole units.`,
  footerData: 'Data and geocoding:',
  footerNote:
    '(CC BY 4.0). The forecast is a model estimate - the nearest station may read something else, especially for wind and rain.',
  footerTech: 'React + TypeScript + Vite, tests with Vitest',
  searchLabel: 'Change place',
  searchPlaceholder: 'City name - e.g. Porto',
  searching: 'Searching cities…',
  searchUnexpectedError: 'Unexpected error while searching.',
  noResultsStatus: (query) => `No results for "${query}". Try another name.`,
  noResultsNote: (query) =>
    `No results for “${query}”. Check the spelling or try a nearby city.`,
  resultsStatus: (count) =>
    `${count} ${count === 1 ? 'city found' : 'cities found'}. Use the arrow keys and Enter to choose.`,
  citiesFound: 'Cities found',
  readingOf: (dateTime, timezone) => `Reading from ${dateTime} - local time (${timezone})`,
  wmoCode: (code) => `WMO code ${code}`,
  currentTempAria: (temp) => `Current temperature: ${temp} degrees Celsius`,
  conditionDetail: (isDay, min, max) =>
    `${isDay ? 'Daytime' : 'Night-time'} at the place${min !== null && max !== null ? `, today between ${min} and ${max}` : ''}`,
  feelsLike: 'Feels like',
  feelsEqual: 'same as the air temperature',
  feelsBelow: (diff) => `${diff}° below the air temperature`,
  feelsAbove: (diff) => `${diff}° above the air temperature`,
  humidity: 'Relative humidity',
  humiditySaturated: 'air almost saturated',
  humidityHumid: 'humid air',
  humidityModerate: 'moderate air',
  humidityDry: 'dry air',
  windAt10m: 'Wind at 10 m',
  windFrom: (cardinal, degrees) => `from ${cardinal} (${degrees}°)`,
  sunToday: "Today's sun",
  sunriseSunset: 'sunrise - sunset',
  daylightAria: (sunrise, sunset, hours, minutes) =>
    `Sunrise at ${sunrise}, sunset at ${sunset}: ${hours} hours and ${minutes} minutes of daylight.`,
  daylightHours: (hours, minutes) => `${hours} h ${minutes} of daylight`,
  dailyHeading: (days) => `Next ${days} days`,
  dailyNote: 'min - max in °C, bar scaled to the week',
  dailyEmpty:
    'Open-Meteo returned no days for this place. Refresh the reading or search for another city.',
  today: 'Today',
  sunriseSr: 'Sunrise ',
  sunsetSr: ', sunset ',
  precipMaxSr: 'Maximum precipitation probability: ',
  rangeAria: (min, max) => `Low of ${min} and high of ${max} degrees Celsius`,
  weekScale: (min) => `week scale: ${min}`,
  hourlyHeading: (hours) => `Next ${hours} hours`,
  hourlyNote: 'local time, droplet = precipitation probability',
  hourlyEmpty:
    'Open-Meteo returned no hours for this place. Refresh the reading or search for another city.',
  curveSummary: (hours, min, max) =>
    `Temperature curve for the next ${hours} hours: between ${min} and ${max} degrees Celsius. The hour-by-hour values are in the list below.`,
  captionMaxMin: (max, min) => `max ${max}, min ${min} in this stretch`,
  captionTemp: 'temperature hour by hour, °C',
  now: 'Now',
  tempAria: (temp) => `${temp} degrees Celsius`,
  precipSr: 'Precipitation probability: ',
  summaryTemp: 'Temperature in this stretch',
  summaryTempValue: (nowTemp, lastTemp, time, delta) =>
    `${nowTemp} now, ${lastTemp} at ${time} (${delta}°)`,
  wettest: 'Most likely precipitation',
  wettestValue: (percent, time) => `${percent} at ${time}`,
  dominant: 'Dominant condition',
  dominantValue: (label, count, total) => `${label} in ${count} of ${total} hours`,
  apiNoConnection: 'No connection to the weather service. Check your internet.',
  apiServiceError: (status) => `The weather service replied with an error (${status}).`,
  apiIncomplete: 'The weather service response was incomplete.',
};

export const messages: Record<Lang, Messages> = { pt, en };
