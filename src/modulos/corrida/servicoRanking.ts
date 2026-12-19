import { clienteApi } from '@/compartilhado/http/clienteApi';
import { ClasseCarro } from '@/compartilhado/tipos/ClasseCarro';
import { RespostaPaginada } from '@/compartilhado/tipos/RespostaPaginada';
import { EntradaRanking } from './EntradaRanking';
import { LiderRota } from './LiderRota';

async function obterRankingRota(
  rotaId: string,
  pagina = 1,
  tamanhoPagina = 20,
  classe?: ClasseCarro | null,
): Promise<RespostaPaginada<EntradaRanking>> {
  const filtroClasse = classe ? `&classe=${classe}` : '';
  return clienteApi.requisitar<RespostaPaginada<EntradaRanking>>(
    `/api/v1/rotas/${rotaId}/ranking?pagina=${pagina}&tamanhoPagina=${tamanhoPagina}${filtroClasse}`,
    {
      metodo: 'GET',
      autenticado: false,
    },
  );
}

async function obterLiderRota(
  rotaId: string,
  classe?: ClasseCarro | null,
): Promise<LiderRota> {
  const filtroClasse = classe ? `?classe=${classe}` : '';
  return clienteApi.requisitar<LiderRota>(`/api/v1/rotas/${rotaId}/lider${filtroClasse}`, {
    metodo: 'GET',
    autenticado: false,
  });
}

/**
 * Serviço público de consulta de ranking e líder (KOM) das rotas na grid-api.
 */
export const servicoRanking = {
  obterRankingRota,
  obterLiderRota,
};
