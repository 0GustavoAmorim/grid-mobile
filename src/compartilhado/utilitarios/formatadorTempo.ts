/**
 * Formata um tempo de corrida em segundos para o padrão MM:SS.mmm.
 */
export function formatarTempoCorrida(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos <= 0) {
    return '00:00.000';
  }

  const totalMilissegundos = Math.round(segundos * 1000);
  const minutos = Math.floor(totalMilissegundos / 60_000);
  const restanteMs = totalMilissegundos % 60_000;
  const segundosInteiros = Math.floor(restanteMs / 1000);
  const milissegundos = restanteMs % 1000;

  const mm = String(minutos).padStart(2, '0');
  const ss = String(segundosInteiros).padStart(2, '0');
  const mmm = String(milissegundos).padStart(3, '0');

  return `${mm}:${ss}.${mmm}`;
}

/**
 * Formata uma velocidade em km/h no padrão PT-BR para exibição no HUD.
 */
export function formatarVelocidadeKmh(kmh: number): string {
  if (!Number.isFinite(kmh) || kmh <= 0) {
    return '0,0 km/h';
  }

  return `${kmh.toFixed(1).replace('.', ',')} km/h`;
}
