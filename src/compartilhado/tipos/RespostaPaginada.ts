/**
 * Envelope padrão de respostas paginadas retornadas pela grid-api.
 */
export interface RespostaPaginada<T> {
  itens: T[];
  pagina: number;
  tamanhoPagina: number;
  totalItens: number;
  totalPaginas: number;
  temProximaPagina: boolean;
}
