import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { TelaCadastro } from '../TelaCadastro';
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

function criarPropsNavegacao(termoAceito?: boolean) {
  return {
    navigation: {
      navigate: jest.fn(),
      goBack: jest.fn(),
    } as never,
    route: { key: 'Cadastro', name: 'Cadastro', params: { termoAceito } } as never,
  };
}

describe('TelaCadastro', () => {
  const mockCadastrar = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useSessaoPiloto as jest.Mock).mockReturnValue({
      cadastrar: mockCadastrar,
    });
  });

  it('deve validar senha forte e aceite do termo antes de cadastrar', async () => {
    const { getByPlaceholderText, getByText } = render(
      <TelaCadastro {...criarPropsNavegacao()} />,
    );

    fireEvent.changeText(getByPlaceholderText('piloto@grid.com.br'), 'piloto@grid.com.br');
    fireEvent.changeText(getByPlaceholderText('ex: SennaNight'), 'SennaNight');
    fireEvent.changeText(getByPlaceholderText('Crie uma senha forte'), 'fraca');
    fireEvent.press(getByText('CADASTRAR PILOTO'));

    await waitFor(() => {
      expect(
        getByText('A senha ainda não atende a todos os requisitos de segurança.'),
      ).toBeTruthy();
    });

    fireEvent.changeText(getByPlaceholderText('Crie uma senha forte'), 'Grid@2026');
    fireEvent.press(getByText('CADASTRAR PILOTO'));

    await waitFor(() => {
      expect(
        getByText('Leia e aceite o Termo de Segurança v1.0 para continuar.'),
      ).toBeTruthy();
    });
    expect(mockCadastrar).not.toHaveBeenCalled();
  });

  it('deve enviar dados completos quando senha e termo estiverem válidos', async () => {
    mockCadastrar.mockResolvedValue({});
    const { getByPlaceholderText, getByText } = render(
      <TelaCadastro {...criarPropsNavegacao(true)} />,
    );

    fireEvent.changeText(getByPlaceholderText('piloto@grid.com.br'), ' piloto@grid.com.br ');
    fireEvent.changeText(getByPlaceholderText('ex: SennaNight'), 'SennaNight');
    fireEvent.changeText(getByPlaceholderText('Crie uma senha forte'), 'Grid@2026');
    fireEvent.press(getByText('CADASTRAR PILOTO'));

    await waitFor(() => {
      expect(mockCadastrar).toHaveBeenCalledWith({
        email: 'piloto@grid.com.br',
        senha: 'Grid@2026',
        apelido: 'SennaNight',
        nomeCompleto: undefined,
        regiao: undefined,
        aceitouTermoSeguranca: true,
        versaoTermoSeguranca: '1.0',
      });
    });
  });

  it('deve manter campos opcionais ocultos por padrão e exibi-los ao tocar no toggle', () => {
    const { queryByPlaceholderText, getByText } = render(
      <TelaCadastro {...criarPropsNavegacao()} />,
    );

    expect(queryByPlaceholderText('Seu nome')).toBeNull();
    expect(queryByPlaceholderText('ex: São Paulo - SP')).toBeNull();

    fireEvent.press(getByText('+ ADICIONAR NOME E REGIÃO (OPCIONAL)'));

    expect(queryByPlaceholderText('Seu nome')).toBeTruthy();
    expect(queryByPlaceholderText('ex: São Paulo - SP')).toBeTruthy();
    expect(getByText('− OCULTAR OPCIONAIS')).toBeTruthy();
  });
});
