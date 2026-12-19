import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { ResumoRota } from '../ResumoRota';
import { TelaListaRotas } from '../TelaListaRotas';
import { useListaRotas } from '../useListaRotas';

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, props, children),
  };
});

jest.mock('../useListaRotas', () => ({
  useListaRotas: jest.fn(),
}));

const rotaExemplo: ResumoRota = {
  id: 'rota-1',
  nome: 'Marginal Expressa',
  distanciaMetros: 5100,
  pontoLargada: { longitude: -46.63, latitude: -23.55 },
  pontoChegada: { longitude: -46.64, latitude: -23.56 },
  nomeLocalLargada: 'Ponte Estaiada',
  nomeLocalChegada: 'Parque Villa-Lobos',
  oficial: true,
  cidade: 'São Paulo',
  estado: 'SP',
  criadoEm: '2026-12-18T18:00:00Z',
};

function criarPropsNavegacao() {
  return {
    navigation: {
      navigate: jest.fn(),
    } as never,
    route: { key: 'ListaRotas', name: 'ListaRotas' } as never,
  };
}

function mockEstadoLista(sobrescrita: Partial<ReturnType<typeof useListaRotas>> = {}) {
  (useListaRotas as jest.Mock).mockReturnValue({
    rotas: [],
    totalItens: 0,
    carregandoInicial: false,
    carregandoMais: false,
    atualizando: false,
    temProximaPagina: false,
    mensagemErro: null,
    carregarProximaPagina: jest.fn(),
    recarregar: jest.fn(),
    tentarNovamente: jest.fn(),
    ...sobrescrita,
  });
}

describe('TelaListaRotas', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve renderizar estado de carregamento inicial', () => {
    mockEstadoLista({ carregandoInicial: true });

    const { getByText } = render(<TelaListaRotas {...criarPropsNavegacao()} />);
    expect(getByText('CARREGANDO ROTAS...')).toBeTruthy();
  });

  it('deve renderizar lista de rotas, exibir aviso M3 ao selecionar e navegar para PerfilPiloto', () => {
    mockEstadoLista({
      rotas: [rotaExemplo],
      totalItens: 1,
    });

    const props = criarPropsNavegacao();
    const navegacao = props.navigation as { navigate: jest.Mock };
    const { getByText, queryByText } = render(<TelaListaRotas {...props} />);

    expect(getByText('ROTAS')).toBeTruthy();
    expect(getByText('1 DISPONÍVEIS')).toBeTruthy();
    expect(getByText('Marginal Expressa')).toBeTruthy();

    fireEvent.press(getByText('Marginal Expressa'));
    expect(getByText('Mapa e detalhes disponíveis na próxima etapa (M3)')).toBeTruthy();

    fireEvent.press(getByText('OK'));
    expect(queryByText('Mapa e detalhes disponíveis na próxima etapa (M3)')).toBeNull();

    fireEvent.press(getByText('PERFIL'));
    expect(navegacao.navigate).toHaveBeenCalledWith('PerfilPiloto');
  });

  it('deve renderizar estado vazio quando não houver rotas', () => {
    mockEstadoLista({ rotas: [], totalItens: 0 });

    const { getByText } = render(<TelaListaRotas {...criarPropsNavegacao()} />);
    expect(getByText('Nenhuma rota disponível no momento')).toBeTruthy();
  });

  it('deve renderizar estado de erro e acionar tentarNovamente ao clicar no botão', () => {
    const tentarNovamente = jest.fn();
    mockEstadoLista({
      rotas: [],
      mensagemErro: 'Falha ao consultar rotas.',
      tentarNovamente,
    });

    const { getByText } = render(<TelaListaRotas {...criarPropsNavegacao()} />);
    expect(getByText('ERRO AO CARREGAR')).toBeTruthy();
    expect(getByText('Falha ao consultar rotas.')).toBeTruthy();

    fireEvent.press(getByText('TENTAR NOVAMENTE'));
    expect(tentarNovamente).toHaveBeenCalledTimes(1);
  });
});
