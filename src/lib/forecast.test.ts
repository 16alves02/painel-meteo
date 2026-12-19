import { describe, expect, it } from 'vitest';
import {
  buildForecastUrl,
  buildGeocodingUrl,
  hourlyCurvePoints,
  isCurrentHour,
  selectNextHours,
  temperatureRangeBar,
  zipDaily,
  zipHourly,
} from './forecast';
import type { HourlyPoint } from './types';

function makeHourly(startHour: number, count: number): HourlyPoint[] {
  return Array.from({ length: count }, (_, i) => {
    const hour = String(startHour + i).padStart(2, '0');
    return {
      time: `2026-12-19T${hour}:00`,
      temperature: 10 + i,
      weatherCode: 0,
      precipitationProbability: 0,
    };
  });
}

describe('selectNextHours', () => {
  const hourly = makeHourly(0, 24);

  it('inclui a hora em curso como primeira entrada', () => {
    const next = selectNextHours(hourly, '2026-12-19T14:15', 12);
    expect(next).toHaveLength(10); // 14:00..23:00, a série acaba às 23:00
    expect(next[0]?.time).toBe('2026-12-19T14:00');
    expect(next[1]?.time).toBe('2026-12-19T15:00');
  });

  it('respeita o número de horas pedido', () => {
    const next = selectNextHours(hourly, '2026-12-19T08:59', 6);
    expect(next.map((p) => p.time)).toEqual([
      '2026-12-19T08:00',
      '2026-12-19T09:00',
      '2026-12-19T10:00',
      '2026-12-19T11:00',
      '2026-12-19T12:00',
      '2026-12-19T13:00',
    ]);
  });

  it('antes do início da série devolve desde o início', () => {
    const next = selectNextHours(hourly, '2026-12-18T23:30', 3);
    expect(next[0]?.time).toBe('2026-12-19T00:00');
    expect(next).toHaveLength(3);
  });

  it('depois do fim da série devolve lista vazia', () => {
    expect(selectNextHours(hourly, '2026-12-20T01:00', 12)).toEqual([]);
  });

  it('série vazia ou count inválido devolve lista vazia', () => {
    expect(selectNextHours([], '2026-12-19T14:15')).toEqual([]);
    expect(selectNextHours(hourly, '2026-12-19T14:15', 0)).toEqual([]);
  });

  it('atravessa a meia-noite quando a série continua no dia seguinte', () => {
    const twoDays: HourlyPoint[] = [
      ...makeHourly(22, 2),
      { time: '2026-12-20T00:00', temperature: 8, weatherCode: 3, precipitationProbability: 10 },
      { time: '2026-12-20T01:00', temperature: 7, weatherCode: 3, precipitationProbability: 10 },
    ];
    const next = selectNextHours(twoDays, '2026-12-19T22:40', 4);
    expect(next.map((p) => p.time)).toEqual([
      '2026-12-19T22:00',
      '2026-12-19T23:00',
      '2026-12-20T00:00',
      '2026-12-20T01:00',
    ]);
  });
});

describe('isCurrentHour', () => {
  it('compara apenas até à hora', () => {
    const point: HourlyPoint = {
      time: '2026-12-19T14:00',
      temperature: 15,
      weatherCode: 0,
      precipitationProbability: 0,
    };
    expect(isCurrentHour(point, '2026-12-19T14:15')).toBe(true);
    expect(isCurrentHour(point, '2026-12-19T15:00')).toBe(false);
  });
});

describe('buildGeocodingUrl', () => {
  it('pesquisa em português com limite de resultados e codifica acentos', () => {
    const url = new URL(buildGeocodingUrl('Oliveira de Azeméis'));
    expect(url.origin + url.pathname).toBe('https://geocoding-api.open-meteo.com/v1/search');
    expect(url.searchParams.get('name')).toBe('Oliveira de Azeméis');
    expect(url.searchParams.get('count')).toBe('5');
    expect(url.searchParams.get('language')).toBe('pt');
    expect(url.searchParams.get('format')).toBe('json');
  });

  it('remove espaços nas pontas da pesquisa', () => {
    const url = new URL(buildGeocodingUrl('  Lisboa  '));
    expect(url.searchParams.get('name')).toBe('Lisboa');
  });
});

describe('buildForecastUrl', () => {
  it('pede atual, horária e diária no fuso do local', () => {
    const url = new URL(buildForecastUrl(40.839, -8.476));
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(url.searchParams.get('latitude')).toBe('40.839');
    expect(url.searchParams.get('longitude')).toBe('-8.476');
    expect(url.searchParams.get('timezone')).toBe('auto');
    expect(url.searchParams.get('current')).toContain('temperature_2m');
    expect(url.searchParams.get('current')).toContain('apparent_temperature');
    expect(url.searchParams.get('current')).toContain('relative_humidity_2m');
    expect(url.searchParams.get('current')).toContain('wind_speed_10m');
    expect(url.searchParams.get('current')).toContain('weather_code');
    expect(url.searchParams.get('hourly')).toContain('temperature_2m');
    expect(url.searchParams.get('daily')).toContain('temperature_2m_max');
    expect(url.searchParams.get('daily')).toContain('temperature_2m_min');
  });
});

describe('zipHourly e zipDaily', () => {
  it('junta séries paralelas por índice e preserva nulls', () => {
    const hourly = zipHourly({
      time: ['2026-12-19T14:00', '2026-12-19T15:00'],
      temperature_2m: [15.2, null],
      weather_code: [0, 61],
      precipitation_probability: [0, 80],
    });
    expect(hourly).toEqual([
      { time: '2026-12-19T14:00', temperature: 15.2, weatherCode: 0, precipitationProbability: 0 },
      { time: '2026-12-19T15:00', temperature: null, weatherCode: 61, precipitationProbability: 80 },
    ]);
  });

  it('junta os dias com máximos, mínimos e nascer/pôr do sol', () => {
    const daily = zipDaily({
      time: ['2026-12-19'],
      weather_code: [2],
      temperature_2m_max: [17.4],
      temperature_2m_min: [8.1],
      precipitation_probability_max: [20],
      sunrise: ['2026-12-19T07:52'],
      sunset: ['2026-12-19T17:14'],
    });
    expect(daily[0]).toEqual({
      date: '2026-12-19',
      weatherCode: 2,
      temperatureMax: 17.4,
      temperatureMin: 8.1,
      precipitationProbabilityMax: 20,
      sunrise: '2026-12-19T07:52',
      sunset: '2026-12-19T17:14',
    });
  });
});

describe('temperatureRangeBar', () => {
  it('posiciona o intervalo do dia dentro da semana', () => {
    // Semana 0..20, dia 5..15 -> começa a 25%, ocupa 50%.
    expect(temperatureRangeBar(5, 15, 0, 20)).toEqual({ left: 25, width: 50 });
  });

  it('dia igual à semana ocupa a barra toda', () => {
    expect(temperatureRangeBar(0, 20, 0, 20)).toEqual({ left: 0, width: 100 });
  });

  it('semana sem amplitude não divide por zero', () => {
    expect(temperatureRangeBar(10, 10, 10, 10)).toEqual({ left: 0, width: 100 });
  });

  it('valores em falta devolvem null', () => {
    expect(temperatureRangeBar(null, 15, 0, 20)).toBeNull();
    expect(temperatureRangeBar(5, null, 0, 20)).toBeNull();
  });
});

describe('hourlyCurvePoints', () => {
  it('projeta temperaturas no viewBox, mais quente mais acima', () => {
    const hours = makeHourly(12, 3).map((h, i) => ({ ...h, temperature: [10, 20, 15][i] ?? null }));
    const points = hourlyCurvePoints(hours, 720, 140, 18);
    expect(points).toHaveLength(3);
    expect(points[0]).toMatchObject({ x: 0, y: 122, temperature: 10, index: 0 });
    expect(points[1]).toMatchObject({ x: 360, y: 18, temperature: 20, index: 1 });
    expect(points[2]?.x).toBe(720);
    expect(points[2]?.y).toBeCloseTo(70);
  });

  it('omite horas sem temperatura mas mantém o alinhamento', () => {
    const hours = makeHourly(12, 3).map((h, i) => ({
      ...h,
      temperature: i === 1 ? null : 10 + i,
    }));
    const points = hourlyCurvePoints(hours);
    expect(points.map((p) => p.index)).toEqual([0, 2]);
    expect(points[1]?.x).toBe(720);
  });

  it('sem amplitude térmica a curva fica a meio', () => {
    const hours = makeHourly(12, 4).map((h) => ({ ...h, temperature: 12 }));
    expect(hourlyCurvePoints(hours).every((p) => p.y === 70)).toBe(true);
  });

  it('série vazia ou com um só valor não desenha curva', () => {
    expect(hourlyCurvePoints([])).toEqual([]);
    expect(hourlyCurvePoints(makeHourly(12, 1))).toEqual([]);
    const semDados = makeHourly(12, 3).map((h) => ({ ...h, temperature: null }));
    expect(hourlyCurvePoints(semDados)).toEqual([]);
  });
});
