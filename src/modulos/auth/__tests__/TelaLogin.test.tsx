import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { TelaLogin } from '../TelaLogin';
import { useSessaoPiloto } from '../useSessaoPiloto';

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, props, children),
  };
});

jest.mock('../useSessaoPiloto', () => ({
  useSessaoPiloto: jest.fn(),
}));

function criarPropsNavegacao() {
  return {
    navigation: {
      navigate: jest.fn(),
      goBack: jest.fn(),
    } as never,
    route: { key: 'Login', name: 'Login' } as never,
  };
}

describe('TelaLogin', () => {
  const mockEntrar = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useSessaoPiloto as jest.Mock).mockReturnValue({
      entrar: mockEntrar,
    });
  });

  it('deve exigir e-mail e senha antes de enviar', async () => {
    const { getByText } = render(<TelaLogin {...criarPropsNavegacao()} />);

    fireEvent.press(getByText('ENTRAR NO GRID'));

    await waitFor(() => {
      expect(getByText('CÓDIGO: VALIDACAO')).toBeTruthy();
    });
    expect(getByText('Informe seu e-mail e sua senha para entrar.')).toBeTruthy();
    expect(mockEntrar).not.toHaveBeenCalled();
  });

  it('deve exibir tratamento específico para AUTH.CONTA_BLOQUEADA e HTTP 429', async () => {
    mockEntrar.mockRejectedValueOnce(
      ErroApi.deResposta(423, {
        codigoErro: 'AUTH.CONTA_BLOQUEADA',
        detail: 'Conta bloqueada temporariamente.',
      }),
    );

    const { getByPlaceholderText, getByText } = render(<TelaLogin {...criarPropsNavegacao()} />);

    fireEvent.changeText(getByPlaceholderText('piloto@grid.com.br'), 'piloto@grid.com.br');
    fireEvent.changeText(getByPlaceholderText('••••••••'), 'SenhaErrada1!');
    fireEvent.press(getByText('ENTRAR NO GRID'));

    await waitFor(() => {
      expect(getByText('CÓDIGO: AUTH.CONTA_BLOQUEADA')).toBeTruthy();
    });
    expect(getByText('Conta bloqueada temporariamente.')).toBeTruthy();

    mockEntrar.mockRejectedValueOnce(ErroApi.deResposta(429, {}));
    fireEvent.press(getByText('ENTRAR NO GRID'));

    await waitFor(() => {
      expect(getByText('CÓDIGO: HTTP_429')).toBeTruthy();
    });
  });

  it('deve navegar para Cadastro e DiagnosticoSaude pelos atalhos', () => {
    const props = criarPropsNavegacao();
    const navegacao = props.navigation as { navigate: jest.Mock };
    const { getByText } = render(<TelaLogin {...props} />);

    fireEvent.press(getByText('CRIAR PILOTO'));
    expect(navegacao.navigate).toHaveBeenCalledWith('Cadastro');

    fireEvent.press(getByText('DIAGNÓSTICO DE API (/HEALTH)'));
    expect(navegacao.navigate).toHaveBeenCalledWith('DiagnosticoSaude');
  });
});
