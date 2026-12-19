import { act, renderHook, waitFor } from '@testing-library/react-native';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { DetalhesRota } from '../DetalhesRota';
import { servicoRotas } from '../servicoRotas';
import { useDetalhesRota } from '../useDetalhesRota';

const detalhesExemplo: DetalhesRota = {
  id: 'rota-1',
  nome: 'Interlagos Street',
  descricao: 'Traçado urbano rápido',
  distanciaMetros: 4200,
  pontoLargada: { longitude: -46.69, latitude: -23.7 },
  pontoChegada: { longitude: -46.7, latitude: -23.71 },
  nomeLocalLargada: 'Portão 7',
  nomeLocalChegada: 'Curva S',
  trajeto: [
    { longitude: -46.69, latitude: -23.7 },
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

describe('useDetalhesRota', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve carregar detalhes da rota pelo rotaId na montagem', async () => {
    const spyObter = jest
      .spyOn(servicoRotas, 'obterDetalhesRota')
      .mockResolvedValue(detalhesExemplo);

    const { result } = renderHook(() => useDetalhesRota('rota-1'));

    await waitFor(() => {
      expect(result.current.carregando).toBe(false);
    });

    expect(spyObter).toHaveBeenCalledWith('rota-1');
    expect(result.current.rota).toEqual(detalhesExemplo);
    expect(result.current.mensagemErro).toBeNull();
  });

  it('deve tratar ErroApi e permitir tentarNovamente', async () => {
    jest
      .spyOn(servicoRotas, 'obterDetalhesRota')
      .mockRejectedValueOnce(ErroApi.deResposta(404, { detail: 'Rota não encontrada.' }))
      .mockResolvedValueOnce(detalhesExemplo);

    const { result } = renderHook(() => useDetalhesRota('rota-404'));

    await waitFor(() => {
      expect(result.current.carregando).toBe(false);
    });

    expect(result.current.rota).toBeNull();
    expect(result.current.mensagemErro).toBe('Rota não encontrada.');

    await act(async () => {
      await result.current.tentarNovamente();
    });

    expect(result.current.mensagemErro).toBeNull();
    expect(result.current.rota).toEqual(detalhesExemplo);
  });
});
