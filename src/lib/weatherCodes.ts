/**
 * Tradução dos códigos meteorológicos WMO devolvidos pela Open-Meteo
 * para português europeu, com uma categoria visual para o ícone.
 * Referência: https://open-meteo.com/en/docs (WMO Weather interpretation codes)
 */

export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm'
  | 'unknown';

export interface WeatherInfo {
  label: string;
  category: WeatherCategory;
}

export type WeatherLang = 'pt' | 'en';

const WEATHER_CODES: Readonly<Record<number, WeatherInfo & { labelEn: string }>> = {
  0: { label: 'Céu limpo', labelEn: 'Clear sky', category: 'clear' },
  1: { label: 'Predominantemente limpo', labelEn: 'Mainly clear', category: 'clear' },
  2: { label: 'Parcialmente nublado', labelEn: 'Partly cloudy', category: 'partly-cloudy' },
  3: { label: 'Nublado', labelEn: 'Overcast', category: 'cloudy' },
  45: { label: 'Nevoeiro', labelEn: 'Fog', category: 'fog' },
  48: { label: 'Nevoeiro com geada', labelEn: 'Depositing rime fog', category: 'fog' },
  51: { label: 'Chuvisco fraco', labelEn: 'Light drizzle', category: 'drizzle' },
  53: { label: 'Chuvisco moderado', labelEn: 'Moderate drizzle', category: 'drizzle' },
  55: { label: 'Chuvisco forte', labelEn: 'Dense drizzle', category: 'drizzle' },
  56: { label: 'Chuvisco gelado fraco', labelEn: 'Light freezing drizzle', category: 'drizzle' },
  57: { label: 'Chuvisco gelado forte', labelEn: 'Dense freezing drizzle', category: 'drizzle' },
  61: { label: 'Chuva fraca', labelEn: 'Slight rain', category: 'rain' },
  63: { label: 'Chuva moderada', labelEn: 'Moderate rain', category: 'rain' },
  65: { label: 'Chuva forte', labelEn: 'Heavy rain', category: 'rain' },
  66: { label: 'Chuva gelada fraca', labelEn: 'Light freezing rain', category: 'rain' },
  67: { label: 'Chuva gelada forte', labelEn: 'Heavy freezing rain', category: 'rain' },
  71: { label: 'Neve fraca', labelEn: 'Slight snow', category: 'snow' },
  73: { label: 'Neve moderada', labelEn: 'Moderate snow', category: 'snow' },
  75: { label: 'Neve forte', labelEn: 'Heavy snow', category: 'snow' },
  77: { label: 'Grãos de neve', labelEn: 'Snow grains', category: 'snow' },
  80: { label: 'Aguaceiros fracos', labelEn: 'Slight rain showers', category: 'rain' },
  81: { label: 'Aguaceiros moderados', labelEn: 'Moderate rain showers', category: 'rain' },
  82: { label: 'Aguaceiros violentos', labelEn: 'Violent rain showers', category: 'rain' },
  85: { label: 'Aguaceiros de neve fracos', labelEn: 'Slight snow showers', category: 'snow' },
  86: { label: 'Aguaceiros de neve fortes', labelEn: 'Heavy snow showers', category: 'snow' },
  95: { label: 'Trovoada', labelEn: 'Thunderstorm', category: 'storm' },
  96: { label: 'Trovoada com granizo fraco', labelEn: 'Thunderstorm with slight hail', category: 'storm' },
  99: { label: 'Trovoada com granizo forte', labelEn: 'Thunderstorm with heavy hail', category: 'storm' },
};

const UNKNOWN: WeatherInfo & { labelEn: string } = {
  label: 'Condições desconhecidas',
  labelEn: 'Unknown conditions',
  category: 'unknown',
};

/** Devolve a descrição de um código WMO no idioma pedido; nunca lança exceção. */
export function getWeatherInfo(
  code: number | null | undefined,
  lang: WeatherLang = 'pt',
): WeatherInfo {
  const info =
    code === null || code === undefined || !Number.isFinite(code)
      ? UNKNOWN
      : (WEATHER_CODES[code] ?? UNKNOWN);
  return { label: lang === 'en' ? info.labelEn : info.label, category: info.category };
}
