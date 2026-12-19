import { clienteApi } from '@/compartilhado/http/clienteApi';
import { DadosRegistrarTentativa } from './DadosRegistrarTentativa';
import { TentativaCorrida } from './TentativaCorrida';

async function registrarTentativa(
  rotaId: string,
  dados: DadosRegistrarTentativa,
): Promise<TentativaCorrida> {
  return clienteApi.requisitar<TentativaCorrida>(`/api/v1/rotas/${rotaId}/tentativas`, {
    metodo: 'POST',
    corpo: dados,
    autenticado: true,
  });
}

async function obterTentativa(tentativaId: string): Promise<TentativaCorrida> {
  return clienteApi.requisitar<TentativaCorrida>(`/api/v1/tentativas/${tentativaId}`, {
    metodo: 'GET',
    autenticado: true,
  });
}

/**
 * Serviço autenticado para envio e consulta de tentativas cronometradas na grid-api.
 */
export const servicoTentativas = {
  registrarTentativa,
  obterTentativa,
};
