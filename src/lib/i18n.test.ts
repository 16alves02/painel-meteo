import { describe, expect, it } from 'vitest';
import { formatDay, formatLocalDateTime, windCardinal } from './format';
import { buildGeocodingUrl } from './forecast';
import { messages, resolveLang } from './i18n';
import { getWeatherInfo } from './weatherCodes';

describe('resolveLang', () => {
  it('?lang= manda sobre o guardado', () => {
    expect(resolveLang('?lang=en', 'pt')).toBe('en');
    expect(resolveLang('?lang=pt', 'en')).toBe('pt');
    expect(resolveLang('?lang=en-GB', null)).toBe('en');
  });

  it('sem URL usa o guardado e por defeito pt-PT', () => {
    expect(resolveLang('', 'en')).toBe('en');
    expect(resolveLang('', null)).toBe('pt');
    expect(resolveLang('?lang=fr', null)).toBe('pt');
  });
});

describe('traduções EN', () => {
  it('nome e título em inglês', () => {
    expect(messages.en.brand).toBe('Weather Panel');
    expect(messages.en.documentTitle).toContain('Weather Panel');
    expect(messages.pt.brand).toBe('Painel Meteo');
  });

  it('condições WMO, dias da semana e cardeais em inglês', () => {
    expect(getWeatherInfo(0, 'en').label).toBe('Clear sky');
    expect(getWeatherInfo(61, 'en').label).toBe('Slight rain');
    expect(getWeatherInfo(95, 'en').label).toBe('Thunderstorm');
    expect(getWeatherInfo(42, 'en').label).toBe('Unknown conditions');
    expect(formatDay('2026-12-19', 'en')).toBe('Sat 19 Dec');
    expect(formatLocalDateTime('2026-12-19T14:15', 'en')).toBe('Saturday, 14:15');
    expect(windCardinal(225, 'en')).toBe('SW');
    expect(windCardinal(270, 'en')).toBe('W');
  });

  it('geocoding pede resultados no idioma da interface', () => {
    expect(new URL(buildGeocodingUrl('Porto', 5, 'en')).searchParams.get('language')).toBe('en');
    expect(new URL(buildGeocodingUrl('Porto')).searchParams.get('language')).toBe('pt');
  });
});
