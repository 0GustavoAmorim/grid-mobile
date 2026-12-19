import { act, renderHook, waitFor } from '@testing-library/react-native';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { EntradaRanking } from '../EntradaRanking';
import { LiderRota } from '../LiderRota';
import { servicoRanking } from '../servicoRanking';
import { useRankingRota } from '../useRankingRota';

function criarEntrada(tentativaId: string, posicao: number, apelido = 'SennaNight'): EntradaRanking {
  return {
    posicao,
    ehLider: posicao === 1,
    tentativaId,
    pilotoId: `piloto-${posicao}`,
    apelidoPiloto: apelido,
    tempoTotalSegundos: 102.35 + posicao,
    tempoTotalFormatado: `01:4${posicao}.350`,
    velocidadeMediaKmh: 118.4,
    velocidadeMaximaKmh: 184.2,
    zeroACemSegundos: 4.8,
    registradaEm: '2026-12-19T00:00:00Z',
    classeCarro: 'B',
    modeloCarro: 'Skyline R34',
  };
}

function criarLider(entrada: EntradaRanking | null): LiderRota {
  return {
    rotaId: 'rota-1',
    nomeRota: 'Interlagos Street',
    possuiLider: entrada !== null,
    lider: entrada,
  };
}

describe('useRankingRota', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve carregar líder e página 1 na montagem e paginar sem duplicar', async () => {
    const e1 = criarEntrada('t1', 1);
    const e2 = criarEntrada('t2', 2, 'DriftKing');
    const e3 = criarEntrada('t3', 3, 'ApexPro');

    jest.spyOn(servicoRanking, 'obterLiderRota').mockResolvedValue(criarLider(e1));
    const spyRanking = jest
      .spyOn(servicoRanking, 'obterRankingRota')
      .mockResolvedValueOnce({
        itens: [e1, e2],
        pagina: 1,
        tamanhoPagina: 2,
        totalItens: 3,
        totalPaginas: 2,
        temProximaPagina: true,
      })
      .mockResolvedValueOnce({
        itens: [e2, e3],
        pagina: 2,
        tamanhoPagina: 2,
        totalItens: 3,
        totalPaginas: 2,
        temProximaPagina: false,
      });

    const { result } = renderHook(() => useRankingRota('rota-1', 2));

    await waitFor(() => {
      expect(result.current.carregandoInicial).toBe(false);
    });

    expect(result.current.liderRota?.possuiLider).toBe(true);
    expect(result.current.entradas.map((e) => e.tentativaId)).toEqual(['t1', 't2']);

    await act(async () => {
      await result.current.carregarProximaPagina();
    });

    expect(spyRanking).toHaveBeenNthCalledWith(2, 'rota-1', 2, 2, null);
    expect(result.current.entradas.map((e) => e.tentativaId)).toEqual(['t1', 't2', 't3']);
    expect(result.current.temProximaPagina).toBe(false);
  });

  it('deve ignorar resposta obsoleta ao trocar filtro de classe rapidamente', async () => {
    const entradaTodas = criarEntrada('t-todas', 1, 'PilotoGeral');
    const entradaClasseB = criarEntrada('t-b', 1, 'PilotoClasseB');

    let resolverPrimeira!: (valor: Awaited<ReturnType<typeof servicoRanking.obterRankingRota>>) => void;
    const promessaPrimeira = new Promise<
      Awaited<ReturnType<typeof servicoRanking.obterRankingRota>>
    >((resolve) => {
      resolverPrimeira = resolve;
    });

    jest
      .spyOn(servicoRanking, 'obterLiderRota')
      .mockResolvedValueOnce(criarLider(entradaTodas))
      .mockResolvedValueOnce(criarLider(entradaClasseB));

    jest
      .spyOn(servicoRanking, 'obterRankingRota')
      .mockReturnValueOnce(promessaPrimeira)
      .mockResolvedValueOnce({
        itens: [entradaClasseB],
        pagina: 1,
        tamanhoPagina: 20,
        totalItens: 1,
        totalPaginas: 1,
        temProximaPagina: false,
      });

    const { result } = renderHook(() => useRankingRota('rota-1'));

    act(() => {
      result.current.selecionarClasse('B');
    });

    await waitFor(() => {
      expect(result.current.carregandoInicial).toBe(false);
    });

    expect(result.current.classeSelecionada).toBe('B');
    expect(result.current.entradas.map((e) => e.tentativaId)).toEqual(['t-b']);

    await act(async () => {
      resolverPrimeira({
        itens: [entradaTodas],
        pagina: 1,
        tamanhoPagina: 20,
        totalItens: 1,
        totalPaginas: 1,
        temProximaPagina: false,
      });
    });

    expect(result.current.entradas.map((e) => e.tentativaId)).toEqual(['t-b']);
  });

  it('deve tratar ErroApi e permitir tentarNovamente e recarregar', async () => {
    const e1 = criarEntrada('t1', 1);
    jest.spyOn(servicoRanking, 'obterLiderRota').mockResolvedValue(criarLider(e1));
    const spyRanking = jest
      .spyOn(servicoRanking, 'obterRankingRota')
      .mockRejectedValueOnce(ErroApi.deRede('REDE_INDISPONIVEL', 'Sem conexão.'))
      .mockResolvedValue({
        itens: [e1],
        pagina: 1,
        tamanhoPagina: 20,
        totalItens: 1,
        totalPaginas: 1,
        temProximaPagina: false,
      });

    const { result } = renderHook(() => useRankingRota('rota-1'));

    await waitFor(() => {
      expect(result.current.carregandoInicial).toBe(false);
    });

    expect(result.current.mensagemErro).toBe('Sem conexão.');

    await act(async () => {
      await result.current.tentarNovamente();
    });

    expect(result.current.mensagemErro).toBeNull();
    expect(result.current.entradas).toHaveLength(1);

    await act(async () => {
      await result.current.recarregar();
    });
    expect(spyRanking).toHaveBeenCalledTimes(3);
  });
});
