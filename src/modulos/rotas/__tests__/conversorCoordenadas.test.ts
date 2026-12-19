import {
  calcularRegiaoInicial,
  converterTrajetoParaMapa,
  paraCoordenadaMapa,
} from '../conversorCoordenadas';

describe('conversorCoordenadas', () => {
  it('deve converter CoordenadaGeografica para CoordenadaMapa', () => {
    expect(paraCoordenadaMapa({ longitude: -46.63, latitude: -23.55 })).toEqual({
      latitude: -23.55,
      longitude: -46.63,
    });
  });

  it('deve filtrar coordenadas inválidas ou fora dos limites geográficos', () => {
    const convertidas = converterTrajetoParaMapa([
      { longitude: -46.63, latitude: -23.55 },
      { longitude: 200, latitude: -23.55 },
      { longitude: -46.64, latitude: -95 },
      { longitude: Number.NaN, latitude: -23.56 },
      { longitude: -46.65, latitude: -23.57 },
    ]);

    expect(convertidas).toEqual([
      { latitude: -23.55, longitude: -46.63 },
      { latitude: -23.57, longitude: -46.65 },
    ]);
  });

  it('deve calcular região inicial centralizada com margem mínima segura', () => {
    const regiao = calcularRegiaoInicial([
      { latitude: -23.55, longitude: -46.63 },
      { latitude: -23.57, longitude: -46.65 },
    ]);

    expect(regiao.latitude).toBeCloseTo(-23.56, 5);
    expect(regiao.longitude).toBeCloseTo(-46.64, 5);
    expect(regiao.latitudeDelta).toBeGreaterThanOrEqual(0.006);
    expect(regiao.longitudeDelta).toBeGreaterThanOrEqual(0.006);
  });
});
