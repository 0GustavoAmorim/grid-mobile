import { clienteApi } from '@/compartilhado/http/clienteApi';
import { RespostaPaginada } from '@/compartilhado/tipos/RespostaPaginada';
import { DetalhesRota } from './DetalhesRota';
import { FiltroProximidade } from './FiltroProximidade';
import { ResumoRota } from './ResumoRota';

async function listarRotas(
  pagina = 1,
  tamanhoPagina = 20,
  proximidade?: FiltroProximidade | null,
): Promise<RespostaPaginada<ResumoRota>> {
  const filtroProximidade = proximidade
    ? `&latitude=${proximidade.latitude}&longitude=${proximidade.longitude}&raioKm=${proximidade.raioKm}`
    : '';

  return clienteApi.requisitar<RespostaPaginada<ResumoRota>>(
    `/api/v1/rotas?pagina=${pagina}&tamanhoPagina=${tamanhoPagina}${filtroProximidade}`,
    {
      metodo: 'GET',
      autenticado: true,
    },
  );
}

async function obterDetalhesRota(rotaId: string): Promise<DetalhesRota> {
  return clienteApi.requisitar<DetalhesRota>(`/api/v1/rotas/${rotaId}`, {
    metodo: 'GET',
    autenticado: true,
  });
}

/**
 * Serviço de consulta ao catálogo de rotas da grid-api.
 */
export const servicoRotas = {
  listarRotas,
  obterDetalhesRota,
};
