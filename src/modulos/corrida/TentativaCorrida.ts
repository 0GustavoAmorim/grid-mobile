import { ClasseCarro } from '@/compartilhado/tipos/ClasseCarro';

/**
 * Tentativa de corrida registrada e avaliada pelo motor anti-trapaça da grid-api.
 */
export interface TentativaCorrida {
  id: string;
  rotaId: string;
  pilotoId: string;
  status: 'Verificada' | 'Rejeitada' | 'Pendente';
  motivoRejeicao: string | null;
  iniciadaEm: string;
  finalizadaEm: string;
  tempoTotal: string;
  velocidadeMediaKmh: number;
  velocidadeMaximaKmh: number;
  zeroACemSegundos: number | null;
  distanciaPercorridaMetros: number;
  quantidadePontos: number;
  criadoEm: string;
  carroId?: string | null;
  classeCarro?: ClasseCarro | null;
}
