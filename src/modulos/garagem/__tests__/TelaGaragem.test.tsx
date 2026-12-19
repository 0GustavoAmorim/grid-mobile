import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CarroGaragem } from '../CarroGaragem';
import { TelaGaragem } from '../TelaGaragem';
import { useGaragem } from '../useGaragem';

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, props, children),
  };
});

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.fn(),
}));

jest.mock('../useGaragem', () => ({
  useGaragem: jest.fn(),
}));

const carroExemplo: CarroGaragem = {
  id: 'carro-1',
  pilotoId: 'piloto-1',
  marca: 'Nissan',
  modelo: 'Skyline R34',
  ano: 1999,
  tracao: 'AWD',
  potenciaCv: 330,
  pesoKg: 1560,
  preparacao: 'Stage2',
  relacaoPesoPotenciaKgPorCv: 4.73,
  relacaoPotenciaPesoCvPorTon: 211.5,
  classe: 'A',
  urlFoto: null,
  principal: true,
  criadoEm: '2026-12-19T15:00:00Z',
  atualizadoEm: '2026-12-19T15:00:00Z',
};

function criarPropsNavegacao() {
  return {
    navigation: {
      canGoBack: jest.fn(() => true),
      goBack: jest.fn(),
      navigate: jest.fn(),
    } as never,
    route: { key: 'Garagem', name: 'Garagem' } as never,
  };
}

function mockEstadoGaragem(sobrescrita: Partial<ReturnType<typeof useGaragem>> = {}) {
  (useGaragem as jest.Mock).mockReturnValue({
    carros: [],
    carroPrincipal: null,
    carregando: false,
    atualizando: false,
    processandoId: null,
    mensagemErro: null,
    recarregar: jest.fn(),
    definirPrincipal: jest.fn(),
    removerCarro: jest.fn(),
    ...sobrescrita,
  });
}

describe('TelaGaragem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve exibir estado de carregamento inicial', () => {
    mockEstadoGaragem({ carregando: true });

    const { getByText } = render(<TelaGaragem {...criarPropsNavegacao()} />);
    expect(getByText('CARREGANDO GARAGEM...')).toBeTruthy();
  });

  it('deve exibir estado vazio com atalho para cadastrar primeiro carro', () => {
    mockEstadoGaragem({ carros: [] });
    const props = criarPropsNavegacao();
    const nav = props.navigation as { navigate: jest.Mock };

    const { getByText } = render(<TelaGaragem {...props} />);
    expect(getByText('Nenhum veículo cadastrado na sua garagem.')).toBeTruthy();

    fireEvent.press(getByText('CADASTRAR PRIMEIRO CARRO'));
    expect(nav.navigate).toHaveBeenCalledWith('FormularioCarro');
  });

  it('deve exibir estado de erro e permitir tentar novamente', () => {
    const recarregar = jest.fn();
    mockEstadoGaragem({ mensagemErro: 'Erro ao carregar garagem.', recarregar });

    const { getByText } = render(<TelaGaragem {...criarPropsNavegacao()} />);
    expect(getByText('ERRO NA GARAGEM')).toBeTruthy();
    expect(getByText('Erro ao carregar garagem.')).toBeTruthy();

    fireEvent.press(getByText('TENTAR NOVAMENTE'));
    expect(recarregar).toHaveBeenCalledTimes(1);
  });

  it('deve listar veículos e navegar para novo carro ao tocar em + NOVO CARRO', () => {
    mockEstadoGaragem({ carros: [carroExemplo], carroPrincipal: carroExemplo });
    const props = criarPropsNavegacao();
    const nav = props.navigation as { navigate: jest.Mock };

    const { getByText } = render(<TelaGaragem {...props} />);
    expect(getByText('Nissan Skyline R34')).toBeTruthy();

    fireEvent.press(getByText('+ NOVO CARRO'));
    expect(nav.navigate).toHaveBeenCalledWith('FormularioCarro');
  });
});
