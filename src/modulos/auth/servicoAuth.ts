import { clienteApi } from '@/compartilhado/http/clienteApi';
import { DadosAceiteTermo } from './DadosAceiteTermo';
import { DadosCadastro } from './DadosCadastro';
import { DadosLogin } from './DadosLogin';
import { Piloto } from './Piloto';
import { RespostaAutenticacao } from './RespostaAutenticacao';

async function cadastrar(dados: DadosCadastro): Promise<RespostaAutenticacao> {
  return clienteApi.requisitar<RespostaAutenticacao>('/api/v1/auth/cadastrar', {
    metodo: 'POST',
    corpo: dados,
  });
}

async function entrar(dados: DadosLogin): Promise<RespostaAutenticacao> {
  return clienteApi.requisitar<RespostaAutenticacao>('/api/v1/auth/login', {
    metodo: 'POST',
    corpo: dados,
  });
}

async function renovar(refreshToken: string): Promise<RespostaAutenticacao> {
  return clienteApi.requisitar<RespostaAutenticacao>('/api/v1/auth/renovar', {
    metodo: 'POST',
    corpo: { refreshToken },
  });
}

async function sair(refreshToken: string, tokenAcesso?: string): Promise<void> {
  await clienteApi.requisitar<void>('/api/v1/auth/sair', {
    metodo: 'POST',
    corpo: { refreshToken },
    tokenAcesso,
  });
}

async function obterPerfilEu(): Promise<Piloto> {
  return clienteApi.requisitar<Piloto>('/api/v1/pilotos/eu', {
    metodo: 'GET',
    autenticado: true,
  });
}

async function aceitarTermoSeguranca(dados: DadosAceiteTermo): Promise<Piloto> {
  return clienteApi.requisitar<Piloto>('/api/v1/pilotos/eu/termo-seguranca', {
    metodo: 'POST',
    corpo: dados,
    autenticado: true,
  });
}

/**
 * Serviço de comunicação com os endpoints de autenticação e piloto da grid-api.
 */
export const servicoAuth = {
  cadastrar,
  entrar,
  renovar,
  sair,
  obterPerfilEu,
  aceitarTermoSeguranca,
};
