import { CoordenadaGeografica } from '@/compartilhado/tipos/CoordenadaGeografica';

const RAIO_TERRA_METROS = 6_371_000;

function grausParaRadianos(graus: number): number {
  return (graus * Math.PI) / 180;
}

/**
 * Calcula a distância geodésica entre duas coordenadas em metros (Haversine).
 */
export function calcularDistanciaMetros(
  origem: CoordenadaGeografica,
  destino: CoordenadaGeografica,
): number {
  const deltaLat = grausParaRadianos(destino.latitude - origem.latitude);
  const deltaLng = grausParaRadianos(destino.longitude - origem.longitude);

  const lat1 = grausParaRadianos(origem.latitude);
  const lat2 = grausParaRadianos(destino.latitude);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return RAIO_TERRA_METROS * c;
}

/**
 * Verifica se a posição atual está dentro do raio de uma cerca geográfica.
 */
export function estaDentroDaCerca(
  posicao: CoordenadaGeografica,
  centro: CoordenadaGeografica,
  raioMetros: number,
): boolean {
  if (!Number.isFinite(raioMetros) || raioMetros <= 0) {
    return false;
  }

  return calcularDistanciaMetros(posicao, centro) <= raioMetros;
}

/**
 * Normaliza a direção da bússola/GPS para o intervalo [0, 360).
 */
export function normalizarDirecaoGraus(heading: number | null | undefined): number {
  if (heading === null || heading === undefined || !Number.isFinite(heading)) {
    return 0;
  }

  const normalizado = ((heading % 360) + 360) % 360;
  return normalizado >= 360 ? 0 : normalizado;
}

/**
 * Converte velocidade de m/s para km/h garantindo valor não negativo.
 */
export function converterVelocidadeParaKmh(metrosPorSegundo: number | null | undefined): number {
  if (
    metrosPorSegundo === null ||
    metrosPorSegundo === undefined ||
    !Number.isFinite(metrosPorSegundo) ||
    metrosPorSegundo < 0
  ) {
    return 0;
  }

  return metrosPorSegundo * 3.6;
}
