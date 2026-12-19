import { describe, expect, it } from 'vitest';
import {
  formatDay,
  formatHour,
  formatLocalDateTime,
  formatPercent,
  formatTemperature,
  formatTemperatureWithUnit,
  formatWeekday,
  formatWindSpeed,
  windCardinal,
} from './format';

describe('formatTemperature', () => {
  it('arredonda para o grau inteiro', () => {
    expect(formatTemperature(21.6)).toBe('22°');
    expect(formatTemperature(21.4)).toBe('21°');
    expect(formatTemperature(-3.6)).toBe('-4°');
  });

  it('nunca mostra -0°', () => {
    expect(formatTemperature(-0.4)).toBe('0°');
    expect(formatTemperature(0)).toBe('0°');
  });

  it('valores em falta viram travessão', () => {
    expect(formatTemperature(null)).toBe('-');
    expect(formatTemperature(undefined)).toBe('-');
    expect(formatTemperature(Number.NaN)).toBe('-');
  });

  it('com unidade usa °C', () => {
    expect(formatTemperatureWithUnit(18.2)).toBe('18 °C');
    expect(formatTemperatureWithUnit(null)).toBe('-');
  });
});

describe('formatWindSpeed e formatPercent', () => {
  it('vento em km/h arredondado', () => {
    expect(formatWindSpeed(12.4)).toBe('12 km/h');
    expect(formatWindSpeed(0)).toBe('0 km/h');
    expect(formatWindSpeed(null)).toBe('-');
  });

  it('percentagens arredondadas', () => {
    expect(formatPercent(63.5)).toBe('64%');
    expect(formatPercent(null)).toBe('-');
  });
});

describe('windCardinal', () => {
  it('pontos cardeais principais', () => {
    expect(windCardinal(0)).toBe('N');
    expect(windCardinal(45)).toBe('NE');
    expect(windCardinal(90)).toBe('E');
    expect(windCardinal(180)).toBe('S');
    expect(windCardinal(225)).toBe('SO');
    expect(windCardinal(270)).toBe('O');
    expect(windCardinal(315)).toBe('NO');
  });

  it('normaliza valores fora de [0, 360)', () => {
    expect(windCardinal(360)).toBe('N');
    expect(windCardinal(405)).toBe('NE');
    expect(windCardinal(-90)).toBe('O');
  });

  it('valor em falta vira travessão', () => {
    expect(windCardinal(null)).toBe('-');
    expect(windCardinal(undefined)).toBe('-');
  });
});

describe('formatHour', () => {
  it('lê a hora local diretamente da cadeia ISO', () => {
    expect(formatHour('2026-12-19T14:05')).toBe('14:05');
    expect(formatHour('2026-12-19T00:00')).toBe('00:00');
  });

  it('entradas inválidas viram travessão', () => {
    expect(formatHour('2026-12-19')).toBe('-');
    expect(formatHour(null)).toBe('-');
    expect(formatHour(undefined)).toBe('-');
    expect(formatHour('')).toBe('-');
  });
});

describe('formatDay e formatWeekday', () => {
  it('dia da semana certo para a data indicada', () => {
    // 19 de dezembro de 2026 é um sábado.
    expect(formatWeekday('2026-12-19')).toBe('sábado');
    expect(formatWeekday('2026-12-21')).toBe('segunda-feira');
  });

  it('formato curto inclui dia e mês', () => {
    const formatted = formatDay('2026-12-19');
    expect(formatted).toContain('19');
    expect(formatted.toLowerCase()).toContain('dez');
  });

  it('entradas inválidas viram travessão', () => {
    expect(formatDay('sem-data')).toBe('-');
    expect(formatWeekday(null)).toBe('-');
  });
});

describe('formatLocalDateTime', () => {
  it('junta dia da semana e hora local', () => {
    expect(formatLocalDateTime('2026-12-19T14:15')).toBe('sábado, 14:15');
  });

  it('entrada inválida vira travessão', () => {
    expect(formatLocalDateTime(null)).toBe('-');
    expect(formatLocalDateTime('2026-12-19')).toBe('-');
  });
});
