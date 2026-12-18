/**
 * Perfil do piloto autenticado na grid-api.
 */
export interface Piloto {
  id: string;
  usuarioId: string;
  apelido: string;
  nomeCompleto: string | null;
  urlAvatar: string | null;
  regiao: string | null;
  pontuacaoElo: number;
  aceitouTermoSeguranca: boolean;
  versaoTermoSeguranca: string | null;
  termoSegurancaAceitoEm: string | null;
  criadoEm: string;
}
