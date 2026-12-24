import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { ResumoRota } from '../ResumoRota';
import { servicoRotas } from '../servicoRotas';
import { useListaRotas } from '../useListaRotas';

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

function criarRota(id: string, nome: string): ResumoRota {
  return {
    id,
    nome,
    distanciaMetros: 3200,
    pontoLargada: { longitude: -46.63, latitude: -23.55 },
    pontoChegada: { longitude: -46.64, latitude: -23.56 },
    nomeLocalLargada: 'Ponto A',
    nomeLocalChegada: 'Ponto B',
    oficial: true,
    cidade: 'São Paulo',
    estado: 'SP',
    criadoEm: '2026-12-18T18:00:00Z',
  };
}

describe('useListaRotas', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve carregar página 1 na montagem e paginar para página 2 sem duplicar itens', async () => {
    const spyListar = jest
      .spyOn(servicoRotas, 'listarRotas')
      .mockResolvedValueOnce({
        itens: [criarRota('r1', 'Marginal Expressa'), criarRota('r2', 'Serra Sul')],
        pagina: 1,
        tamanhoPagina: 2,
        totalItens: 3,
        totalPaginas: 2,
        temProximaPagina: true,
      })
      .mockResolvedValueOnce({
        itens: [criarRota('r2', 'Serra Sul'), criarRota('r3', 'Anchieta Noturna')],
        pagina: 2,
        tamanhoPagina: 2,
        totalItens: 3,
        totalPaginas: 2,
        temProximaPagina: false,
      });

    const { result } = renderHook(() => useListaRotas(2));

    await waitFor(() => {
      expect(result.current.carregandoInicial).toBe(false);
    });

    expect(result.current.rotas.map((r) => r.id)).toEqual(['r1', 'r2']);
    expect(result.current.totalItens).toBe(3);
    expect(result.current.temProximaPagina).toBe(true);

    await act(async () => {
      await result.current.carregarProximaPagina();
    });

    expect(spyListar).toHaveBeenNthCalledWith(2, 2, 2, null);
    expect(result.current.rotas.map((r) => r.id)).toEqual(['r1', 'r2', 'r3']);
    expect(result.current.temProximaPagina).toBe(false);

    await act(async () => {
      await result.current.carregarProximaPagina();
    });
    expect(spyListar).toHaveBeenCalledTimes(2);
  });

  it('deve tratar ErroApi e permitir tentarNovamente e recarregar', async () => {
    const spyListar = jest
      .spyOn(servicoRotas, 'listarRotas')
      .mockRejectedValueOnce(ErroApi.deRede('REDE_INDISPONIVEL', 'Sem conexão com a API.'))
      .mockResolvedValueOnce({
        itens: [criarRota('r1', 'Circuito Centro')],
        pagina: 1,
        tamanhoPagina: 20,
        totalItens: 1,
        totalPaginas: 1,
        temProximaPagina: false,
      })
      .mockResolvedValueOnce({
        itens: [criarRota('r1', 'Circuito Centro'), criarRota('r4', 'Rota Litoral')],
        pagina: 1,
        tamanhoPagina: 20,
        totalItens: 2,
        totalPaginas: 1,
        temProximaPagina: false,
      });

    const { result } = renderHook(() => useListaRotas());

    await waitFor(() => {
      expect(result.current.carregandoInicial).toBe(false);
    });

    expect(result.current.mensagemErro).toBe('Sem conexão com a API.');
    expect(result.current.rotas).toEqual([]);

    await act(async () => {
      await result.current.tentarNovamente();
    });

    expect(result.current.mensagemErro).toBeNull();
    expect(result.current.rotas.map((r) => r.id)).toEqual(['r1']);

    await act(async () => {
      await result.current.recarregar();
    });

    expect(spyListar).toHaveBeenCalledTimes(3);
    expect(result.current.totalItens).toBe(2);
  });

  it('deve solicitar GPS e filtrar rotas por raioKm ao selecionar proximidade', async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: 'granted',
    });
    (Location.getCurrentPositionAsync as jest.Mock).mockResolvedValue({
      coords: { latitude: -23.55, longitude: -46.63 },
    });

    const spyListar = jest.spyOn(servicoRotas, 'listarRotas').mockResolvedValue({
      itens: [criarRota('r1', 'Rota Próxima')],
      pagina: 1,
      tamanhoPagina: 20,
      totalItens: 1,
      totalPaginas: 1,
      temProximaPagina: false,
    });

    const { result } = renderHook(() => useListaRotas());

    await waitFor(() => {
      expect(result.current.carregandoInicial).toBe(false);
    });

    await act(async () => {
      await result.current.selecionarRaioKm(10);
    });

    expect(result.current.raioKmSelecionado).toBe(10);
    expect(result.current.avisoLocalizacao).toBeNull();
    expect(spyListar).toHaveBeenLastCalledWith(1, 20, {
      latitude: -23.55,
      longitude: -46.63,
      raioKm: 10,
    });
  });

  it('deve exibir avisoLocalizacao e manter TODAS se permissão de GPS for negada', async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: 'denied',
    });

    jest.spyOn(servicoRotas, 'listarRotas').mockResolvedValue({
      itens: [criarRota('r1', 'Rota Geral')],
      pagina: 1,
      tamanhoPagina: 20,
      totalItens: 1,
      totalPaginas: 1,
      temProximaPagina: false,
    });

    const { result } = renderHook(() => useListaRotas());

    await waitFor(() => {
      expect(result.current.carregandoInicial).toBe(false);
    });

    await act(async () => {
      await result.current.selecionarRaioKm(25);
    });

    expect(result.current.raioKmSelecionado).toBeNull();
    expect(result.current.avisoLocalizacao).toBeTruthy();
  });
});
