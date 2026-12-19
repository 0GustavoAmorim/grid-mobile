import { EntradaRanking } from './EntradaRanking';

/**
 * Dados do líder atual (Recorde/KOM) de uma rota.
 */
export interface LiderRota {
  rotaId: string;
  nomeRota: string;
  possuiLider: boolean;
  lider: EntradaRanking | null;
}
