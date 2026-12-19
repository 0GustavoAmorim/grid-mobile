import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { EntradaRanking } from '../EntradaRanking';
import { TelaRankingRota } from '../TelaRankingRota';
import { useRankingRota } from '../useRankingRota';

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, props, children),
  };
});

jest.mock('../useRankingRota', () => ({
  useRankingRota: jest.fn(),
}));

const entradaLider: EntradaRanking = {
  posicao: 1,
  ehLider: true,
  tentativaId: 't1',
  pilotoId: 'p1',
  apelidoPiloto: 'SennaNight',
  tempoTotalSegundos: 102.35,
  tempoTotalFormatado: '01:42.350',
  velocidadeMediaKmh: 118.4,
  velocidadeMaximaKmh: 184.2,
  zeroACemSegundos: 4.5,
  registradaEm: '2026-12-19T00:00:00Z',
  classeCarro: 'B',
  modeloCarro: 'Skyline R34',
};

function criarPropsNavegacao(canGoBack = true) {
  return {
    navigation: {
      canGoBack: jest.fn(() => canGoBack),
      goBack: jest.fn(),
      navigate: jest.fn(),
    } as never,
    route: {
      key: 'RankingRota',
      name: 'RankingRota',
      params: { rotaId: 'rota-1', nomeRota: 'Interlagos Street' },
    } as never,
  };
}

function mockEstadoRanking(sobrescrita: Partial<ReturnType<typeof useRankingRota>> = {}) {
  (useRankingRota as jest.Mock).mockReturnValue({
    liderRota: null,
    entradas: [],
    totalItens: 0,
    classeSelecionada: null,
    selecionarClasse: jest.fn(),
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

describe('TelaRankingRota', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve renderizar estado de carregamento inicial', () => {
    mockEstadoRanking({ carregandoInicial: true });

    const { getByText } = render(<TelaRankingRota {...criarPropsNavegacao()} />);
    expect(getByText('CARREGANDO RANKING...')).toBeTruthy();
  });

  it('deve renderizar líder, linhas do ranking e permitir filtrar por classe', () => {
    const selecionarClasse = jest.fn();
    mockEstadoRanking({
      liderRota: {
        rotaId: 'rota-1',
        nomeRota: 'Interlagos Street',
        possuiLider: true,
        lider: entradaLider,
      },
      entradas: [
        entradaLider,
        {
          ...entradaLider,
          posicao: 2,
          ehLider: false,
          tentativaId: 't2',
          apelidoPiloto: 'DriftKing',
          tempoTotalFormatado: '01:45.100',
        },
      ],
      totalItens: 2,
      selecionarClasse,
    });

    const { getByText } = render(<TelaRankingRota {...criarPropsNavegacao()} />);

    expect(getByText('RANKING')).toBeTruthy();
    expect(getByText('Interlagos Street')).toBeTruthy();
    expect(getByText('LÍDER DA ROTA // #01')).toBeTruthy();
    expect(getByText('#01')).toBeTruthy();
    expect(getByText('#02')).toBeTruthy();
    expect(getByText('DriftKing')).toBeTruthy();

    fireEvent.press(getByText('A'));
    expect(selecionarClasse).toHaveBeenCalledWith('A');
  });

  it('deve renderizar estado vazio quando não houver tentativas para o filtro', () => {
    mockEstadoRanking({ entradas: [] });

    const { getByText } = render(<TelaRankingRota {...criarPropsNavegacao()} />);
    expect(getByText('Nenhuma tentativa registrada para este filtro')).toBeTruthy();
  });

  it('deve renderizar estado de erro e acionar tentarNovamente', () => {
    const tentarNovamente = jest.fn();
    mockEstadoRanking({
      entradas: [],
      mensagemErro: 'Falha ao consultar ranking.',
      tentarNovamente,
    });

    const { getByText } = render(<TelaRankingRota {...criarPropsNavegacao()} />);
    expect(getByText('ERRO AO CARREGAR RANKING')).toBeTruthy();
    expect(getByText('Falha ao consultar ranking.')).toBeTruthy();

    fireEvent.press(getByText('TENTAR NOVAMENTE'));
    expect(tentarNovamente).toHaveBeenCalledTimes(1);
  });

  it('deve usar goBack quando possível e fallback para ListaRotas caso contrário', () => {
    mockEstadoRanking();

    const props1 = criarPropsNavegacao(true);
    const nav1 = props1.navigation as { goBack: jest.Mock; navigate: jest.Mock };
    const tela1 = render(<TelaRankingRota {...props1} />);
    fireEvent.press(tela1.getByText('← VOLTAR'));
    expect(nav1.goBack).toHaveBeenCalledTimes(1);

    const props2 = criarPropsNavegacao(false);
    const nav2 = props2.navigation as { goBack: jest.Mock; navigate: jest.Mock };
    const tela2 = render(<TelaRankingRota {...props2} />);
    fireEvent.press(tela2.getByText('← VOLTAR'));
    expect(nav2.navigate).toHaveBeenCalledWith('ListaRotas');
  });
});
