import { act, renderHook, waitFor } from '@testing-library/react-native';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { ResumoRota } from '../ResumoRota';
import { servicoRotas } from '../servicoRotas';
import { useListaRotas } from '../useListaRotas';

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

    expect(spyListar).toHaveBeenNthCalledWith(2, 2, 2);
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
});
