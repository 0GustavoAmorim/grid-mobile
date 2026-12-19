import { clienteApi } from '@/compartilhado/http/clienteApi';
import { CarroGaragem } from './CarroGaragem';
import { DadosAtualizarCarro } from './DadosAtualizarCarro';
import { DadosCadastrarCarro } from './DadosCadastrarCarro';
import { DadosSimularClasse } from './DadosSimularClasse';
import { ResultadoSimulacaoClasse } from './ResultadoSimulacaoClasse';

async function listarCarros(): Promise<CarroGaragem[]> {
  return clienteApi.requisitar<CarroGaragem[]>('/api/v1/garagem', {
    metodo: 'GET',
    autenticado: true,
  });
}

async function obterCarro(id: string): Promise<CarroGaragem> {
  return clienteApi.requisitar<CarroGaragem>(`/api/v1/garagem/${id}`, {
    metodo: 'GET',
    autenticado: true,
  });
}

async function cadastrarCarro(dados: DadosCadastrarCarro): Promise<CarroGaragem> {
  return clienteApi.requisitar<CarroGaragem>('/api/v1/garagem', {
    metodo: 'POST',
    corpo: dados,
    autenticado: true,
  });
}

async function atualizarCarro(id: string, dados: DadosAtualizarCarro): Promise<CarroGaragem> {
  return clienteApi.requisitar<CarroGaragem>(`/api/v1/garagem/${id}`, {
    metodo: 'PUT',
    corpo: dados,
    autenticado: true,
  });
}

async function definirPrincipal(id: string): Promise<void> {
  await clienteApi.requisitar<void>(`/api/v1/garagem/${id}/principal`, {
    metodo: 'PATCH',
    autenticado: true,
  });
}

async function removerCarro(id: string): Promise<void> {
  await clienteApi.requisitar<void>(`/api/v1/garagem/${id}`, {
    metodo: 'DELETE',
    autenticado: true,
  });
}

async function simularClasse(dados: DadosSimularClasse): Promise<ResultadoSimulacaoClasse> {
  return clienteApi.requisitar<ResultadoSimulacaoClasse>('/api/v1/garagem/simular-classe', {
    metodo: 'POST',
    corpo: dados,
    autenticado: false,
  });
}

/**
 * Serviço de gerenciamento da garagem do piloto e simulação de classe na grid-api.
 */
export const servicoGaragem = {
  listarCarros,
  obterCarro,
  cadastrarCarro,
  atualizarCarro,
  definirPrincipal,
  removerCarro,
  simularClasse,
};
