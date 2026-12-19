import { describe, expect, it } from 'vitest';
import { skyTheme } from './sky';

const DAY = '2026-12-19T12:00';
const NIGHT = '2026-12-19T23:30';
const SUNRISE = '2026-12-19T07:52';
const SUNSET = '2026-12-19T17:14';

describe('skyTheme', () => {
  it('céu limpo de dia e de noite', () => {
    expect(skyTheme({ category: 'clear', isDay: true, currentTime: DAY })).toBe('clear-day');
    expect(skyTheme({ category: 'clear', isDay: false, currentTime: NIGHT })).toBe('clear-night');
    expect(skyTheme({ category: 'partly-cloudy', isDay: true, currentTime: DAY })).toBe(
      'clear-day',
    );
  });

  it('nublado e desconhecido seguem dia/noite', () => {
    expect(skyTheme({ category: 'cloudy', isDay: true, currentTime: DAY })).toBe('cloudy-day');
    expect(skyTheme({ category: 'cloudy', isDay: false, currentTime: NIGHT })).toBe(
      'cloudy-night',
    );
    expect(skyTheme({ category: 'unknown', isDay: true, currentTime: DAY })).toBe('cloudy-day');
  });

  it('precipitação, nevoeiro e trovoada mandam sobre a hora', () => {
    expect(skyTheme({ category: 'rain', isDay: true, currentTime: DAY })).toBe('rain');
    expect(skyTheme({ category: 'drizzle', isDay: false, currentTime: NIGHT })).toBe('rain');
    expect(skyTheme({ category: 'snow', isDay: true, currentTime: DAY })).toBe('snow');
    expect(skyTheme({ category: 'fog', isDay: true, currentTime: DAY })).toBe('fog');
    expect(skyTheme({ category: 'storm', isDay: false, currentTime: NIGHT })).toBe('storm');
  });

  it('luz dourada perto do nascer e do pôr do sol reais', () => {
    expect(
      skyTheme({
        category: 'clear',
        isDay: true,
        currentTime: '2026-12-19T17:40',
        sunrise: SUNRISE,
        sunset: SUNSET,
      }),
    ).toBe('golden');
    expect(
      skyTheme({
        category: 'partly-cloudy',
        isDay: false,
        currentTime: '2026-12-19T07:20',
        sunrise: SUNRISE,
        sunset: SUNSET,
      }),
    ).toBe('golden');
  });

  it('fora da janela dourada volta ao tema normal', () => {
    expect(
      skyTheme({
        category: 'clear',
        isDay: true,
        currentTime: DAY,
        sunrise: SUNRISE,
        sunset: SUNSET,
      }),
    ).toBe('clear-day');
    // Chuva ao pôr do sol continua a ser chuva, não luz dourada.
    expect(
      skyTheme({
        category: 'rain',
        isDay: true,
        currentTime: '2026-12-19T17:14',
        sunrise: SUNRISE,
        sunset: SUNSET,
      }),
    ).toBe('rain');
  });

  it('sem nascer/pôr do sol não inventa hora dourada', () => {
    expect(
      skyTheme({ category: 'clear', isDay: true, currentTime: '2026-12-19T17:14' }),
    ).toBe('clear-day');
    expect(
      skyTheme({
        category: 'clear',
        isDay: false,
        currentTime: '2026-12-19T17:14',
        sunrise: null,
        sunset: 'inválido',
      }),
    ).toBe('clear-night');
  });
});
