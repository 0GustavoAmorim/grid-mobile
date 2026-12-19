import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { DetalhesRota } from '@/modulos/rotas/DetalhesRota';
import { servicoTentativas } from '../servicoTentativas';
import { TentativaCorrida } from '../TentativaCorrida';
import { useGravadorCorrida } from '../useGravadorCorrida';

jest.mock('expo-location', () => ({
  Accuracy: { BestForNavigation: 6 },
  requestForegroundPermissionsAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
}));

const rotaExemplo: DetalhesRota = {
  id: 'rota-1',
  nome: 'Interlagos Street',
  descricao: null,
  distanciaMetros: 1000,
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

const tentativaVerificada: TentativaCorrida = {
  id: 'tent-1',
  rotaId: 'rota-1',
  pilotoId: 'piloto-1',
  status: 'Verificada',
  motivoRejeicao: null,
  iniciadaEm: '2026-12-19T13:00:00Z',
  finalizadaEm: '2026-12-19T13:01:00Z',
  tempoTotal: '00:01:00.0000000',
  velocidadeMediaKmh: 95.5,
  velocidadeMaximaKmh: 142.0,
  zeroACemSegundos: 5.4,
  distanciaPercorridaMetros: 1000,
  quantidadePontos: 2,
  criadoEm: '2026-12-19T13:01:01Z',
  carroId: null,
  classeCarro: 'B',
};

function criarLocalizacao(
  latitude: number,
  longitude: number,
  timestamp: number,
  speed = 25,
): Location.LocationObject {
  return {
    coords: {
      latitude,
      longitude,
      altitude: 750,
      accuracy: 5,
      altitudeAccuracy: 5,
      heading: 90,
      speed,
    },
    timestamp,
  };
}

describe('useGravadorCorrida', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve transicionar para permissao_negada quando usuário negar GPS', async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: 'denied',
    });

    const { result } = renderHook(() => useGravadorCorrida(rotaExemplo));

    await waitFor(() => {
      expect(result.current.estado).toBe('permissao_negada');
    });

    expect(Location.watchPositionAsync).not.toHaveBeenCalled();
  });

  it('deve gravar pontos 1Hz, iniciar na largada, finalizar na chegada e enviar tentativa', async () => {
    const removerSub = jest.fn();
    let callbackGps!: (loc: Location.LocationObject) => void;

    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: 'granted',
    });
    (Location.watchPositionAsync as jest.Mock).mockImplementation(
      async (_opts: unknown, cb: (loc: Location.LocationObject) => void) => {
        callbackGps = cb;
        return { remove: removerSub };
      },
    );

    const spyRegistrar = jest
      .spyOn(servicoTentativas, 'registrarTentativa')
      .mockResolvedValue(tentativaVerificada);

    const { result, unmount } = renderHook(() => useGravadorCorrida(rotaExemplo, 'carro-1'));

    await waitFor(() => {
      expect(result.current.estado).toBe('aguardando_largada');
    });

    // Entra na cerca de largada -> inicia em_disputa com ponto 1
    act(() => {
      callbackGps(criarLocalizacao(-23.7, -46.69, 1_700_000_000_000));
    });

    expect(result.current.estado).toBe('em_disputa');
    expect(result.current.quantidadePontos).toBe(1);
    expect(result.current.posicaoAtual).toEqual({
      latitude: -23.7,
      longitude: -46.69,
      direcaoGraus: 90,
    });
    expect(result.current.rastroPercorrido).toEqual([{ latitude: -23.7, longitude: -46.69 }]);

    // Ponto intermediário (sequência 2)
    act(() => {
      callbackGps(criarLocalizacao(-23.705, -46.695, 1_700_000_001_000));
    });
    expect(result.current.quantidadePontos).toBe(2);
    expect(result.current.rastroPercorrido).toHaveLength(2);

    // Entra na cerca de chegada -> finaliza e envia automaticamente
    await act(async () => {
      callbackGps(criarLocalizacao(-23.71, -46.7, 1_700_000_002_000));
    });

    await waitFor(() => {
      expect(result.current.estado).toBe('veredito');
    });

    expect(removerSub).toHaveBeenCalled();
    expect(spyRegistrar).toHaveBeenCalledWith('rota-1', {
      carroId: 'carro-1',
      pontos: expect.arrayContaining([
        expect.objectContaining({ sequencia: 1 }),
        expect.objectContaining({ sequencia: 2 }),
        expect.objectContaining({ sequencia: 3 }),
      ]),
    });
    expect(result.current.tentativaVeredito).toEqual(tentativaVerificada);

    unmount();
  });

  it('deve tratar erro de envio e permitir tentarReenviar com sucesso', async () => {
    const removerSub = jest.fn();
    let callbackGps!: (loc: Location.LocationObject) => void;

    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: 'granted',
    });
    (Location.watchPositionAsync as jest.Mock).mockImplementation(
      async (_opts: unknown, cb: (loc: Location.LocationObject) => void) => {
        callbackGps = cb;
        return { remove: removerSub };
      },
    );

    jest
      .spyOn(servicoTentativas, 'registrarTentativa')
      .mockRejectedValueOnce(ErroApi.deRede('REDE_INDISPONIVEL', 'Sem rede ao enviar.'))
      .mockResolvedValueOnce(tentativaVerificada);

    const { result } = renderHook(() => useGravadorCorrida(rotaExemplo));

    await waitFor(() => {
      expect(result.current.estado).toBe('aguardando_largada');
    });

    act(() => {
      result.current.iniciarDisputaManual();
      callbackGps(criarLocalizacao(-23.701, -46.691, 1_700_000_001_000));
      callbackGps(criarLocalizacao(-23.702, -46.692, 1_700_000_002_000));
    });

    await act(async () => {
      await result.current.finalizarDisputa();
    });

    expect(result.current.estado).toBe('erro');
    expect(result.current.mensagemErro).toBe('Sem rede ao enviar.');

    await act(async () => {
      await result.current.tentarReenviar();
    });

    expect(result.current.estado).toBe('veredito');
    expect(result.current.tentativaVeredito).toEqual(tentativaVerificada);
  });
});
