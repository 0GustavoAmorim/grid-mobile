import { clienteApi } from '@/compartilhado/http/clienteApi';
import { RespostaPaginada } from '@/compartilhado/tipos/RespostaPaginada';
import { DetalhesRota } from './DetalhesRota';
import { ResumoRota } from './ResumoRota';

async function listarRotas(
  pagina = 1,
  tamanhoPagina = 20,
): Promise<RespostaPaginada<ResumoRota>> {
  return clienteApi.requisitar<RespostaPaginada<ResumoRota>>(
    `/api/v1/rotas?pagina=${pagina}&tamanhoPagina=${tamanhoPagina}`,
    {
      metodo: 'GET',
      autenticado: false,
    },
  );
}

async function obterDetalhesRota(rotaId: string): Promise<DetalhesRota> {
  return clienteApi.requisitar<DetalhesRota>(`/api/v1/rotas/${rotaId}`, {
    metodo: 'GET',
    autenticado: false,
  });
}

/**
 * Serviço de consulta ao catálogo público de rotas da grid-api.
 */
export const servicoRotas = {
  listarRotas,
  obterDetalhesRota,
};
