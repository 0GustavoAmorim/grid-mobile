import { CoordenadaGeografica } from '@/compartilhado/tipos/CoordenadaGeografica';

/**
 * Detalhes completos de uma rota competitiva retornados por GET /api/v1/rotas/{id}.
 */
export interface DetalhesRota {
  id: string;
  nome: string;
  descricao: string | null;
  distanciaMetros: number;
  pontoLargada: CoordenadaGeografica;
  pontoChegada: CoordenadaGeografica;
  nomeLocalLargada: string | null;
  nomeLocalChegada: string | null;
  trajeto: CoordenadaGeografica[];
  raioLargadaMetros: number;
  raioChegadaMetros: number;
  toleranciaDesvioMetros: number;
  oficial: boolean;
  cidade: string | null;
  estado: string | null;
  criadoEm: string;
}
