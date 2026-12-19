import { CoordenadaGeografica } from '@/compartilhado/tipos/CoordenadaGeografica';
import { CoordenadaMapa } from './CoordenadaMapa';

interface RegiaoMapa {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

const DELTA_MINIMO = 0.006;
const FATOR_MARGEM = 1.45;

function coordenadaValida(coordenada: CoordenadaGeografica): boolean {
  const { latitude, longitude } = coordenada;

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return false;
  }

  return latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
}

/**
 * Converte uma coordenada da grid-api para o formato do componente de mapa.
 */
export function paraCoordenadaMapa(coordenada: CoordenadaGeografica): CoordenadaMapa {
  return {
    latitude: coordenada.latitude,
    longitude: coordenada.longitude,
  };
}

/**
 * Converte o trajeto da rota filtrando eventuais coordenadas inválidas.
 */
export function converterTrajetoParaMapa(
  trajeto: readonly CoordenadaGeografica[],
): CoordenadaMapa[] {
  return trajeto.filter(coordenadaValida).map(paraCoordenadaMapa);
}

/**
 * Calcula a região inicial centralizada e com margem segura a partir de pontos do mapa.
 */
export function calcularRegiaoInicial(pontos: readonly CoordenadaMapa[]): RegiaoMapa {
  const primeiro = pontos[0];
  if (!primeiro) {
    return {
      latitude: -23.5505,
      longitude: -46.6333,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };
  }

  let latMin = primeiro.latitude;
  let latMax = primeiro.latitude;
  let lngMin = primeiro.longitude;
  let lngMax = primeiro.longitude;

  for (const ponto of pontos) {
    if (ponto.latitude < latMin) latMin = ponto.latitude;
    if (ponto.latitude > latMax) latMax = ponto.latitude;
    if (ponto.longitude < lngMin) lngMin = ponto.longitude;
    if (ponto.longitude > lngMax) lngMax = ponto.longitude;
  }

  const latitude = (latMin + latMax) / 2;
  const longitude = (lngMin + lngMax) / 2;
  const latitudeDelta = Math.max((latMax - latMin) * FATOR_MARGEM, DELTA_MINIMO);
  const longitudeDelta = Math.max((lngMax - lngMin) * FATOR_MARGEM, DELTA_MINIMO);

  return {
    latitude,
    longitude,
    latitudeDelta,
    longitudeDelta,
  };
}
