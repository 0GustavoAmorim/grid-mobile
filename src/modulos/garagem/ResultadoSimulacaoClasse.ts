import { ClasseCarro } from '@/compartilhado/tipos/ClasseCarro';

/**
 * Resultado do cálculo de relação peso/potência e classe competitiva na grid-api.
 */
export interface ResultadoSimulacaoClasse {
  potenciaCv: number;
  pesoKg: number;
  relacaoPesoPotenciaKgPorCv: number;
  relacaoPotenciaPesoCvPorTon: number;
  classe: ClasseCarro;
  descricaoFaixa: string;
}
