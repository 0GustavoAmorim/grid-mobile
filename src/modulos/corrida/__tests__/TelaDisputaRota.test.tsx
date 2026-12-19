import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { DetalhesRota } from '@/modulos/rotas/DetalhesRota';
import { TelaDisputaRota } from '../TelaDisputaRota';
import { TentativaCorrida } from '../TentativaCorrida';
import { useGravadorCorrida } from '../useGravadorCorrida';

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, props, children),
  };
});

const mockMapaRota = jest.fn((_props: Record<string, unknown>) => null);

jest.mock('@/modulos/rotas/MapaRota', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    MapaRota: (props: Record<string, unknown>) => {
      mockMapaRota(props);
      return ReactLib.createElement(View, { testID: 'mapa-rota-fundo' });
    },
  };
});

jest.mock('../useGravadorCorrida', () => ({
  useGravadorCorrida: jest.fn(),
}));

const rotaExemplo: DetalhesRota = {
  id: 'rota-1',
  nome: 'Interlagos Street',
  descricao: null,
  distanciaMetros: 4200,
  pontoLargada: { longitude: -46.69, latitude: -23.7 },
  pontoChegada: { longitude: -46.7, latitude: -23.71 },
  nomeLocalLargada: 'Portão 7',
  nomeLocalChegada: 'Curva S',
  trajeto: [],
  raioLargadaMetros: 30,
  raioChegadaMetros: 40,
  toleranciaDesvioMetros: 25,
  oficial: true,
  cidade: 'São Paulo',
  estado: 'SP',
  criadoEm: '2026-12-18T18:00:00Z',
};

const tentativaExemplo: TentativaCorrida = {
  id: 'tent-1',
  rotaId: 'rota-1',
  pilotoId: 'piloto-1',
  status: 'Verificada',
  motivoRejeicao: null,
  iniciadaEm: '2026-12-19T13:00:00Z',
  finalizadaEm: '2026-12-19T13:01:23Z',
  tempoTotal: '00:01:23.4500000',
  velocidadeMediaKmh: 112.4,
  velocidadeMaximaKmh: 178.9,
  zeroACemSegundos: 4.85,
  distanciaPercorridaMetros: 4200,
  quantidadePontos: 83,
  criadoEm: '2026-12-19T13:01:24Z',
  carroId: null,
  classeCarro: 'B',
};

function criarPropsNavegacao() {
  return {
    navigation: {
      canGoBack: jest.fn(() => true),
      goBack: jest.fn(),
      navigate: jest.fn(),
      replace: jest.fn(),
    } as never,
    route: {
      key: 'DisputaRota',
      name: 'DisputaRota',
      params: { rota: rotaExemplo },
    } as never,
  };
}

function mockGravador(sobrescrita: Partial<ReturnType<typeof useGravadorCorrida>> = {}) {
  (useGravadorCorrida as jest.Mock).mockReturnValue({
    estado: 'aguardando_largada',
    tempoDecorridoMs: 0,
    velocidadeAtualKmh: 0,
    distanciaLargadaMetros: 120,
    distanciaRestanteMetros: 4200,
    dentroCercaLargada: false,
    progresso: 0,
    quantidadePontos: 0,
    posicaoAtual: null,
    rastroPercorrido: [],
    tentativaVeredito: null,
    mensagemErro: null,
    iniciarDisputaManual: jest.fn(),
    finalizarDisputa: jest.fn(),
    abortarDisputa: jest.fn(),
    tentarReenviar: jest.fn(),
    reiniciarFluxo: jest.fn(),
    solicitarPermissaoNovamente: jest.fn(),
    ...sobrescrita,
  });
}

describe('TelaDisputaRota', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve exibir tela de permissão negada e solicitar novamente ao tocar no botão', () => {
    const solicitarPermissaoNovamente = jest.fn();
    mockGravador({ estado: 'permissao_negada', solicitarPermissaoNovamente });

    const { getByText } = render(<TelaDisputaRota {...criarPropsNavegacao()} />);

    expect(getByText('GPS NECESSÁRIO')).toBeTruthy();
    fireEvent.press(getByText('PERMITIR LOCALIZAÇÃO'));
    expect(solicitarPermissaoNovamente).toHaveBeenCalledTimes(1);
  });

  it('deve exibir aguardando_largada com distância e botão LARGAR AGORA', () => {
    const iniciarDisputaManual = jest.fn();
    mockGravador({
      estado: 'aguardando_largada',
      distanciaLargadaMetros: 120,
      iniciarDisputaManual,
    });

    const { getByText } = render(<TelaDisputaRota {...criarPropsNavegacao()} />);

    expect(getByText('AGUARDANDO LARGADA')).toBeTruthy();
    expect(getByText('Distância até a largada: 120 m')).toBeTruthy();
    fireEvent.press(getByText('LARGAR AGORA'));
    expect(iniciarDisputaManual).toHaveBeenCalledTimes(1);
  });

  it('deve ativar Modo Foco Total em em_disputa com confirmação de 2º toque no aborto', () => {
    const abortarDisputa = jest.fn();
    const finalizarDisputa = jest.fn();
    mockGravador({
      estado: 'em_disputa',
      tempoDecorridoMs: 12345,
      velocidadeAtualKmh: 98,
      distanciaRestanteMetros: 2100,
      progresso: 0.5,
      quantidadePontos: 5,
      posicaoAtual: { latitude: -23.705, longitude: -46.695, direcaoGraus: 120 },
      rastroPercorrido: [
        { latitude: -23.7, longitude: -46.69 },
        { latitude: -23.705, longitude: -46.695 },
      ],
      abortarDisputa,
      finalizarDisputa,
    });

    const props = criarPropsNavegacao();
    const nav = props.navigation as { goBack: jest.Mock };
    const { getByText, queryByText } = render(<TelaDisputaRota {...props} />);

    expect(mockMapaRota).toHaveBeenCalledWith(
      expect.objectContaining({
        posicaoPiloto: { latitude: -23.705, longitude: -46.695, direcaoGraus: 120 },
        rastroPercorrido: [
          { latitude: -23.7, longitude: -46.69 },
          { latitude: -23.705, longitude: -46.695 },
        ],
        seguirPiloto: true,
        mostrarLocalizacaoUsuario: false,
      }),
    );

    expect(queryByText('← VOLTAR')).toBeNull();
    expect(getByText('00:12.345')).toBeTruthy();
    expect(getByText('98')).toBeTruthy();
    expect(getByText('2,1 km')).toBeTruthy();

    fireEvent.press(getByText('FINALIZAR'));
    expect(finalizarDisputa).toHaveBeenCalledTimes(1);

    fireEvent.press(getByText('ABORTAR'));
    expect(abortarDisputa).not.toHaveBeenCalled();

    fireEvent.press(getByText('CONFIRMAR ABORTO'));
    expect(abortarDisputa).toHaveBeenCalledTimes(1);
    expect(nav.goBack).toHaveBeenCalledTimes(1);
  });

  it('deve exibir veredito e navegar para RankingRota via replace ao tocar em VER RANKING', () => {
    mockGravador({
      estado: 'veredito',
      tentativaVeredito: tentativaExemplo,
    });

    const props = criarPropsNavegacao();
    const nav = props.navigation as { replace: jest.Mock };
    const { getByText } = render(<TelaDisputaRota {...props} />);

    expect(getByText('TENTATIVA VERIFICADA')).toBeTruthy();
    fireEvent.press(getByText('VER RANKING'));
    expect(nav.replace).toHaveBeenCalledWith('RankingRota', {
      rotaId: 'rota-1',
      nomeRota: 'Interlagos Street',
    });
  });
});
