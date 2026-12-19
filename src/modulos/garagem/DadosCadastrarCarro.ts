import { EstagioPreparacao } from './EstagioPreparacao';
import { TipoTracao } from './TipoTracao';

/**
 * Dados enviados para cadastrar um novo carro na garagem.
 */
export interface DadosCadastrarCarro {
  marca: string;
  modelo: string;
  ano: number;
  tracao: TipoTracao;
  potenciaCv: number;
  pesoKg: number;
  preparacao: EstagioPreparacao;
  urlFoto?: string | null;
  principal?: boolean;
}
