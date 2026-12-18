/**
 * Resultado da verificação de saúde da grid-api via endpoint GET /health.
 */
export interface StatusSaude {
  saudavel: boolean;
  statusTexto: string;
  latenciaMs: number;
  urlApi: string;
  verificadoEm: string;
}
