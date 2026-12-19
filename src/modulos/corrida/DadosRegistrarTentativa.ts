import { PontoTelemetria } from './PontoTelemetria';

/**
 * Payload enviado para registrar uma tentativa cronometrada na grid-api.
 */
export interface DadosRegistrarTentativa {
  pontos: PontoTelemetria[];
  carroId?: string | null;
}
