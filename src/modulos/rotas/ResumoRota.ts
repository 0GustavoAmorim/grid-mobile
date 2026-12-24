import { CoordenadaGeografica } from '@/compartilhado/tipos/CoordenadaGeografica';

/**
 * Resumo de uma rota competitiva retornado na listagem paginada da grid-api.
 */
export interface ResumoRota {
  id: string;
  nome: string;
  distanciaMetros: number;
  pontoLargada: CoordenadaGeografica;
  pontoChegada: CoordenadaGeografica;
  nomeLocalLargada: string | null;
  nomeLocalChegada: string | null;
  oficial: boolean;
  cidade: string | null;
  estado: string | null;
  criadoEm: string;
  distanciaAteLargadaMetros?: number | null;
  publica?: boolean;
  criadoPorPilotoId?: string | null;
}
