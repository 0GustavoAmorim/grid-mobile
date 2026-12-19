import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { DetalhesRota } from '../DetalhesRota';
import { TelaDetalhesRota } from '../TelaDetalhesRota';
import { useDetalhesRota } from '../useDetalhesRota';

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, props, children),
  };
});

jest.mock('react-native-maps', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  const MapView = ReactLib.forwardRef(
    ({ children, ...props }: { children?: React.ReactNode }, _ref: unknown) =>
      ReactLib.createElement(View, { testID: 'mapa-nativo', ...props }, children),
  );
  const Polyline = (props: Record<string, unknown>) =>
    ReactLib.createElement(View, { testID: 'mapa-polyline', ...props });
  const Circle = (props: Record<string, unknown>) =>
    ReactLib.createElement(View, { testID: 'mapa-circle', ...props });
  const Marker = (props: Record<string, unknown>) =>
    ReactLib.createElement(View, { testID: 'mapa-marker', ...props });

  return {
    __esModule: true,
    default: MapView,
    Polyline,
    Circle,
    Marker,
  };
});

jest.mock('../useDetalhesRota', () => ({
  useDetalhesRota: jest.fn(),
}));

const detalhesExemplo: DetalhesRota = {
  id: 'rota-1',
  nome: 'Interlagos Street',
  descricao: null,
  distanciaMetros: 4200,
  pontoLargada: { longitude: -46.69, latitude: -23.7 },
  pontoChegada: { longitude: -46.7, latitude: -23.71 },
  nomeLocalLargada: 'Portão 7',
  nomeLocalChegada: 'Curva S',
  trajeto: [
    { longitude: -46.69, latitude: -23.7 },
    { longitude: -46.695, latitude: -23.705 },
    { longitude: -46.7, latitude: -23.71 },
  ],
  raioLargadaMetros: 30,
  raioChegadaMetros: 40,
  toleranciaDesvioMetros: 25,
  oficial: true,
  cidade: 'São Paulo',
  estado: 'SP',
  criadoEm: '2026-12-18T18:00:00Z',
};

function criarPropsNavegacao(canGoBack = true) {
  return {
    navigation: {
      canGoBack: jest.fn(() => canGoBack),
      goBack: jest.fn(),
      navigate: jest.fn(),
    } as never,
    route: { key: 'DetalhesRota', name: 'DetalhesRota', params: { rotaId: 'rota-1' } } as never,
  };
}

describe('TelaDetalhesRota', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve renderizar estado de carregamento inicial', () => {
    (useDetalhesRota as jest.Mock).mockReturnValue({
      rota: null,
      carregando: true,
      mensagemErro: null,
      tentarNovamente: jest.fn(),
    });

    const { getByText } = render(<TelaDetalhesRota {...criarPropsNavegacao()} />);
    expect(getByText('CARREGANDO MAPA DA ROTA...')).toBeTruthy();
  });

  it('deve renderizar MapaRota com trajeto e cercas além do PainelResumoRota', () => {
    (useDetalhesRota as jest.Mock).mockReturnValue({
      rota: detalhesExemplo,
      carregando: false,
      mensagemErro: null,
      tentarNovamente: jest.fn(),
    });

    const props = criarPropsNavegacao();
    const nav = props.navigation as { navigate: jest.Mock };
    const { getAllByTestId, getByTestId, getByText } = render(
      <TelaDetalhesRota {...props} />,
    );

    expect(getByTestId('mapa-nativo')).toBeTruthy();
    expect(getByTestId('mapa-polyline')).toBeTruthy();
    expect(getAllByTestId('mapa-circle')).toHaveLength(2);
    expect(getAllByTestId('mapa-marker')).toHaveLength(2);
    expect(getByText('Interlagos Street')).toBeTruthy();

    fireEvent.press(getByText('RANKING'));
    expect(nav.navigate).toHaveBeenCalledWith('RankingRota', {
      rotaId: 'rota-1',
      nomeRota: 'Interlagos Street',
    });

    fireEvent.press(getByText('INICIAR DISPUTA'));
    expect(nav.navigate).toHaveBeenCalledWith('DisputaRota', {
      rota: detalhesExemplo,
    });
  });

  it('deve renderizar estado de erro e permitir tentarNovamente', () => {
    const tentarNovamente = jest.fn();
    (useDetalhesRota as jest.Mock).mockReturnValue({
      rota: null,
      carregando: false,
      mensagemErro: 'Falha ao buscar rota.',
      tentarNovamente,
    });

    const { getByText } = render(<TelaDetalhesRota {...criarPropsNavegacao()} />);
    expect(getByText('ERRO AO CARREGAR ROTA')).toBeTruthy();
    expect(getByText('Falha ao buscar rota.')).toBeTruthy();

    fireEvent.press(getByText('TENTAR NOVAMENTE'));
    expect(tentarNovamente).toHaveBeenCalledTimes(1);
  });

  it('deve usar goBack quando possível e fallback para ListaRotas caso contrário', () => {
    (useDetalhesRota as jest.Mock).mockReturnValue({
      rota: detalhesExemplo,
      carregando: false,
      mensagemErro: null,
      tentarNovamente: jest.fn(),
    });

    const propsComHistorico = criarPropsNavegacao(true);
    const nav1 = propsComHistorico.navigation as { goBack: jest.Mock; navigate: jest.Mock };
    const { getByText } = render(<TelaDetalhesRota {...propsComHistorico} />);
    fireEvent.press(getByText('← VOLTAR'));
    expect(nav1.goBack).toHaveBeenCalledTimes(1);

    const propsSemHistorico = criarPropsNavegacao(false);
    const nav2 = propsSemHistorico.navigation as { goBack: jest.Mock; navigate: jest.Mock };
    const tela2 = render(<TelaDetalhesRota {...propsSemHistorico} />);
    fireEvent.press(tela2.getByText('← VOLTAR'));
    expect(nav2.navigate).toHaveBeenCalledWith('ListaRotas');
  });
});
