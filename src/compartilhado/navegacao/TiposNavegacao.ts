import { DetalhesRota } from '@/modulos/rotas/DetalhesRota';

/**
 * Mapeamento de rotas e parâmetros da navegação raiz do aplicativo.
 */
export type ListaParametrosRaiz = {
  Login: undefined;
  Cadastro: { termoAceito?: boolean } | undefined;
  TermoSeguranca: { origem: 'cadastro' | 'sessao'; versao?: string } | undefined;
  ListaRotas: undefined;
  DetalhesRota: { rotaId: string };
  RankingRota: { rotaId: string; nomeRota?: string };
  DisputaRota: { rota: DetalhesRota; carroId?: string | null };
  PerfilPiloto: undefined;
  DiagnosticoSaude: undefined;
};
