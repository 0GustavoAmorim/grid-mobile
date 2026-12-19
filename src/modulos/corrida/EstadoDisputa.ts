/**
 * Estados possíveis do fluxo de disputa cronometrada por GPS.
 */
export type EstadoDisputa =
  | 'aguardando_permissao'
  | 'permissao_negada'
  | 'aguardando_largada'
  | 'em_disputa'
  | 'enviando'
  | 'veredito'
  | 'erro';
