import { ClasseCarro } from '@/compartilhado/tipos/ClasseCarro';
import { EstagioPreparacao } from './EstagioPreparacao';
import { TipoTracao } from './TipoTracao';

/**
 * Veículo cadastrado na garagem do piloto na grid-api.
 */
export interface CarroGaragem {
  id: string;
  pilotoId: string;
  marca: string;
  modelo: string;
  ano: number;
  tracao: TipoTracao;
  potenciaCv: number;
  pesoKg: number;
  preparacao: EstagioPreparacao;
  relacaoPesoPotenciaKgPorCv: number;
  relacaoPotenciaPesoCvPorTon: number;
  classe: ClasseCarro;
  urlFoto: string | null;
  principal: boolean;
  criadoEm: string;
  atualizadoEm: string;
}
