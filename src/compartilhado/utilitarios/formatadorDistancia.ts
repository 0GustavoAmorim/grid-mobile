/**
 * Formata uma distância em metros para exibição legível no HUD (m ou km no padrão PT-BR).
 */
export function formatarDistancia(distanciaMetros: number): string {
  if (!Number.isFinite(distanciaMetros) || distanciaMetros <= 0) {
    return '0 m';
  }

  if (distanciaMetros < 1000) {
    return `${Math.round(distanciaMetros)} m`;
  }

  const quilometros = (distanciaMetros / 1000).toFixed(1).replace('.', ',');
  return `${quilometros} km`;
}
