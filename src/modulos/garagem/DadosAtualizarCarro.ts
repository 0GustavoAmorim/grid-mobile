import { EstagioPreparacao } from './EstagioPreparacao';
import { TipoTracao } from './TipoTracao';

/**
 * Dados enviados para atualizar um carro existente na garagem.
 */
export interface DadosAtualizarCarro {
  marca: string;
  modelo: string;
  ano: number;
  tracao: TipoTracao;
  potenciaCv: number;
  pesoKg: number;
  preparacao: EstagioPreparacao;
  urlFoto?: string | null;
}
