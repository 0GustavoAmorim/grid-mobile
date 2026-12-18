import { Piloto } from './Piloto';

/**
 * Resposta de autenticação e renovação de sessão retornada pela grid-api.
 */
export interface RespostaAutenticacao {
  tokenAcesso: string;
  tokenAcessoExpiraEm: string;
  refreshToken: string;
  refreshTokenExpiraEm: string;
  piloto: Piloto;
}
