import { clienteApi } from '@/compartilhado/http/clienteApi';
import { servicoRanking } from '../servicoRanking';

describe('servicoRanking', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve consultar ranking geral e por classe sem exigir autenticação', async () => {
    const spyRequisitar = jest.spyOn(clienteApi, 'requisitar').mockResolvedValue({
      itens: [],
      pagina: 1,
      tamanhoPagina: 20,
      totalItens: 0,
      totalPaginas: 0,
      temProximaPagina: false,
    });

    await servicoRanking.obterRankingRota('rota-1', 1, 20, null);
    expect(spyRequisitar).toHaveBeenCalledWith(
      '/api/v1/rotas/rota-1/ranking?pagina=1&tamanhoPagina=20',
      { metodo: 'GET', autenticado: false },
    );

    await servicoRanking.obterRankingRota('rota-1', 2, 15, 'B');
    expect(spyRequisitar).toHaveBeenCalledWith(
      '/api/v1/rotas/rota-1/ranking?pagina=2&tamanhoPagina=15&classe=B',
      { metodo: 'GET', autenticado: false },
    );
  });

  it('deve consultar líder da rota geral e filtrado por classe', async () => {
    const spyRequisitar = jest.spyOn(clienteApi, 'requisitar').mockResolvedValue({
      rotaId: 'rota-1',
      nomeRota: 'Interlagos',
      possuiLider: false,
      lider: null,
    });

    await servicoRanking.obterLiderRota('rota-1');
    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/rotas/rota-1/lider', {
      metodo: 'GET',
      autenticado: false,
    });

    await servicoRanking.obterLiderRota('rota-1', 'S');
    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/rotas/rota-1/lider?classe=S', {
      metodo: 'GET',
      autenticado: false,
    });
  });
});
