import { act, renderHook, waitFor } from '@testing-library/react-native';
import { CarroGaragem } from '../CarroGaragem';
import { servicoGaragem } from '../servicoGaragem';
import { useGaragem } from '../useGaragem';

const carrosMock: CarroGaragem[] = [
  {
    id: 'carro-1',
    pilotoId: 'piloto-1',
    marca: 'Honda',
    modelo: 'Civic Si',
    ano: 2020,
    tracao: 'FWD',
    potenciaCv: 206,
    pesoKg: 1320,
    preparacao: 'Original',
    relacaoPesoPotenciaKgPorCv: 6.41,
    relacaoPotenciaPesoCvPorTon: 156.1,
    classe: 'B',
    urlFoto: null,
    principal: true,
    criadoEm: '2026-12-19T10:00:00Z',
    atualizadoEm: '2026-12-19T10:00:00Z',
  },
  {
    id: 'carro-2',
    pilotoId: 'piloto-1',
    marca: 'Porsche',
    modelo: '911 GT3',
    ano: 2023,
    tracao: 'RWD',
    potenciaCv: 510,
    pesoKg: 1435,
    preparacao: 'Pista',
    relacaoPesoPotenciaKgPorCv: 2.81,
    relacaoPotenciaPesoCvPorTon: 355.4,
    classe: 'S',
    urlFoto: null,
    principal: false,
    criadoEm: '2026-12-19T10:00:00Z',
    atualizadoEm: '2026-12-19T10:00:00Z',
  },
];

describe('useGaragem', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve carregar carros, identificar principal, definirPrincipal e removerCarro', async () => {
    jest.spyOn(servicoGaragem, 'listarCarros').mockResolvedValue(carrosMock);
    jest.spyOn(servicoGaragem, 'definirPrincipal').mockResolvedValue(undefined);
    jest.spyOn(servicoGaragem, 'removerCarro').mockResolvedValue(undefined);

    const { result } = renderHook(() => useGaragem());

    await waitFor(() => {
      expect(result.current.carregando).toBe(false);
    });

    expect(result.current.carros).toHaveLength(2);
    expect(result.current.carroPrincipal?.id).toBe('carro-1');

    await act(async () => {
      await result.current.definirPrincipal('carro-2');
    });

    expect(result.current.carroPrincipal?.id).toBe('carro-2');

    await act(async () => {
      await result.current.removerCarro('carro-1');
    });

    expect(result.current.carros).toHaveLength(1);
    expect(result.current.carros[0]?.id).toBe('carro-2');
  });
});
