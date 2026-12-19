import { ClasseCarro } from '@/compartilhado/tipos/ClasseCarro';

/**
 * Entrada individual no ranking de uma rota competitiva.
 */
export interface EntradaRanking {
  posicao: number;
  ehLider: boolean;
  tentativaId: string;
  pilotoId: string;
  apelidoPiloto: string | null;
  tempoTotalSegundos: number;
  tempoTotalFormatado: string;
  velocidadeMediaKmh: number;
  velocidadeMaximaKmh: number;
  zeroACemSegundos: number | null;
  registradaEm: string;
  classeCarro?: ClasseCarro | null;
  modeloCarro?: string | null;
}
