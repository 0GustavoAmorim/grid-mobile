import React from 'react';
import { Text } from 'react-native';
import { act, render, waitFor } from '@testing-library/react-native';
import { armazenamentoSeguro } from '@/compartilhado/seguranca/armazenamentoSeguro';
import { ProvedorSessao } from '../ContextoSessao';
import { Piloto } from '../Piloto';
import { servicoAuth } from '../servicoAuth';
import { useSessaoPiloto } from '../useSessaoPiloto';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  getItemAsync: jest.fn().mockResolvedValue(null),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

const pilotoExemplo: Piloto = {
  id: 'piloto-1',
  usuarioId: 'usuario-1',
  apelido: 'SennaNight',
  nomeCompleto: 'Ayrton Teste',
  urlAvatar: null,
  regiao: 'São Paulo - SP',
  pontuacaoElo: 1250,
  aceitouTermoSeguranca: true,
  versaoTermoSeguranca: '1.0',
  termoSegurancaAceitoEm: '2026-12-18T18:00:00Z',
  criadoEm: '2026-12-18T18:00:00Z',
};

function ConsumidorTeste({
  aoAtualizar,
}: {
  aoAtualizar: (ctx: ReturnType<typeof useSessaoPiloto>) => void;
}): React.JSX.Element {
  const ctx = useSessaoPiloto();
  aoAtualizar(ctx);
  return <Text>{ctx.piloto ? ctx.piloto.apelido : 'deslogado'}</Text>;
}

describe('ContextoSessao', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve hidratar sessão do SecureStore quando houver tokens válidos', async () => {
    jest.spyOn(armazenamentoSeguro, 'obterTokenAcesso').mockResolvedValue('jwt-salvo');
    jest.spyOn(armazenamentoSeguro, 'obterRefreshToken').mockResolvedValue('refresh-salvo');
    jest.spyOn(servicoAuth, 'obterPerfilEu').mockResolvedValue(pilotoExemplo);

    const ref: { atual: ReturnType<typeof useSessaoPiloto> | null } = { atual: null };

    const { getByText } = render(
      <ProvedorSessao>
        <ConsumidorTeste aoAtualizar={(ctx) => { ref.atual = ctx; }} />
      </ProvedorSessao>,
    );

    await waitFor(() => {
      expect(getByText('SennaNight')).toBeTruthy();
    });

    expect(ref.atual?.estaAutenticado).toBe(true);
    expect(ref.atual?.carregandoInicial).toBe(false);
  });

  it('deve limpar tokens locais se hidratação falhar em /pilotos/eu', async () => {
    jest.spyOn(armazenamentoSeguro, 'obterTokenAcesso').mockResolvedValue('jwt-invalido');
    jest.spyOn(armazenamentoSeguro, 'obterRefreshToken').mockResolvedValue('refresh-invalido');
    const espiaoLimpar = jest.spyOn(armazenamentoSeguro, 'limparTokens').mockResolvedValue();
    jest.spyOn(servicoAuth, 'obterPerfilEu').mockRejectedValue(new Error('401'));

    const { getByText } = render(
      <ProvedorSessao>
        <ConsumidorTeste aoAtualizar={() => {}} />
      </ProvedorSessao>,
    );

    await waitFor(() => {
      expect(getByText('deslogado')).toBeTruthy();
    });

    expect(espiaoLimpar).toHaveBeenCalled();
  });

  it('deve autenticar em entrar() e limpar sessão em sair()', async () => {
    jest.spyOn(armazenamentoSeguro, 'obterTokenAcesso').mockResolvedValue(null);
    jest.spyOn(armazenamentoSeguro, 'obterRefreshToken').mockResolvedValue(null);
    const espiaoSalvar = jest.spyOn(armazenamentoSeguro, 'salvarTokens').mockResolvedValue();
    const espiaoLimpar = jest.spyOn(armazenamentoSeguro, 'limparTokens').mockResolvedValue();
    const espiaoSairApi = jest.spyOn(servicoAuth, 'sair').mockResolvedValue();

    jest.spyOn(servicoAuth, 'entrar').mockResolvedValue({
      tokenAcesso: 'novo-jwt',
      tokenAcessoExpiraEm: '2026-12-18T19:00:00Z',
      refreshToken: 'novo-refresh',
      refreshTokenExpiraEm: '2026-12-25T19:00:00Z',
      piloto: pilotoExemplo,
    });

    let contextoAtual!: ReturnType<typeof useSessaoPiloto>;

    const { getByText } = render(
      <ProvedorSessao>
        <ConsumidorTeste aoAtualizar={(ctx) => { contextoAtual = ctx; }} />
      </ProvedorSessao>,
    );

    await waitFor(() => {
      expect(contextoAtual.carregandoInicial).toBe(false);
    });

    await act(async () => {
      await contextoAtual.entrar({ email: 'piloto@grid.com.br', senha: 'Grid@2026' });
    });

    expect(espiaoSalvar).toHaveBeenCalledWith('novo-jwt', 'novo-refresh');
    expect(getByText('SennaNight')).toBeTruthy();

    jest.spyOn(armazenamentoSeguro, 'obterRefreshToken').mockResolvedValue('novo-refresh');

    await act(async () => {
      await contextoAtual.sair();
    });

    expect(espiaoLimpar).toHaveBeenCalled();
    expect(espiaoSairApi).toHaveBeenCalledWith('novo-refresh', 'novo-jwt');
    expect(getByText('deslogado')).toBeTruthy();
  });
});
