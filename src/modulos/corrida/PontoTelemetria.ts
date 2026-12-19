/**
 * Ponto individual de telemetria GPS enviado para validação da tentativa.
 */
export interface PontoTelemetria {
  sequencia: number;
  longitude: number;
  latitude: number;
  velocidadeKmh: number;
  direcaoGraus: number;
  altitudeMetros?: number | null;
  precisaoHorizontalMetros?: number | null;
  registradoEm: string;
}
