/**
 * Dados enviados no cadastro de um novo piloto.
 */
export interface DadosCadastro {
  email: string;
  senha: string;
  apelido: string;
  nomeCompleto?: string;
  regiao?: string;
  aceitouTermoSeguranca: boolean;
  versaoTermoSeguranca: string;
}
