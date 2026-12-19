import {
  calcularDistanciaMetros,
  converterVelocidadeParaKmh,
  estaDentroDaCerca,
  normalizarDirecaoGraus,
} from '../calculoGeografico';

describe('calculoGeografico', () => {
  it('deve calcular distância em metros via Haversine', () => {
    const pontoA = { longitude: -46.6333, latitude: -23.5505 };
    const pontoB = { longitude: -46.6333, latitude: -23.5595 };

    const distancia = calcularDistanciaMetros(pontoA, pontoB);
    expect(distancia).toBeGreaterThan(950);
    expect(distancia).toBeLessThan(1050);
  });

  it('deve verificar se posição está dentro da cerca', () => {
    const centro = { longitude: -46.6333, latitude: -23.5505 };
    expect(estaDentroDaCerca(centro, centro, 30)).toBe(true);
    expect(
      estaDentroDaCerca({ longitude: -46.65, latitude: -23.5505 }, centro, 30),
    ).toBe(false);
    expect(estaDentroDaCerca(centro, centro, 0)).toBe(false);
  });

  it('deve normalizar direção em [0, 360) e converter velocidade para km/h', () => {
    expect(normalizarDirecaoGraus(-45)).toBe(315);
    expect(normalizarDirecaoGraus(360)).toBe(0);
    expect(normalizarDirecaoGraus(null)).toBe(0);

    expect(converterVelocidadeParaKmh(10)).toBeCloseTo(36, 5);
    expect(converterVelocidadeParaKmh(-2)).toBe(0);
    expect(converterVelocidadeParaKmh(undefined)).toBe(0);
  });
});
