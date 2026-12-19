import { formatarTempoCorrida, formatarVelocidadeKmh } from '../formatadorTempo';

describe('formatadorTempo', () => {
  it('deve formatar segundos em MM:SS.mmm', () => {
    expect(formatarTempoCorrida(83.456)).toBe('01:23.456');
    expect(formatarTempoCorrida(9.05)).toBe('00:09.050');
    expect(formatarTempoCorrida(0)).toBe('00:00.000');
    expect(formatarTempoCorrida(-5)).toBe('00:00.000');
  });

  it('deve formatar velocidade em km/h no padrão PT-BR', () => {
    expect(formatarVelocidadeKmh(124.5)).toBe('124,5 km/h');
    expect(formatarVelocidadeKmh(0)).toBe('0,0 km/h');
  });
});
