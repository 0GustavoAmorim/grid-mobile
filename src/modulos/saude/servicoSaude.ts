import { clienteApi } from '@/compartilhado/http/clienteApi';
import { StatusSaude } from './StatusSaude';

function extrairStatusTexto(resposta: unknown): string {
  if (typeof resposta === 'string' && resposta.trim().length > 0) {
    return resposta.trim();
  }

  if (resposta && typeof resposta === 'object' && 'status' in resposta) {
    const status = (resposta as { status?: unknown }).status;
    if (typeof status === 'string' && status.trim().length > 0) {
      return status.trim();
    }
  }

  return 'Online';
}

async function verificarSaude(): Promise<StatusSaude> {
  const inicioMs = Date.now();
  const resposta = await clienteApi.requisitar<unknown>('/health');
  const latenciaMs = Math.max(1, Date.now() - inicioMs);

  return {
    saudavel: true,
    statusTexto: extrairStatusTexto(resposta),
    latenciaMs,
    urlApi: clienteApi.obterUrlBase(),
    verificadoEm: new Date().toLocaleTimeString('pt-BR'),
  };
}

/**
 * Serviço de diagnóstico de conectividade com a grid-api.
 */
export const servicoSaude = {
  verificarSaude,
};
