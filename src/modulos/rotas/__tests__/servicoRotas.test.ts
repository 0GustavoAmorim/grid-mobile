import { clienteApi } from '@/compartilhado/http/clienteApi';
import { servicoRotas } from '../servicoRotas';

describe('servicoRotas', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve consultar GET /api/v1/rotas com paginação padrão sem autenticação obrigatória', async () => {
    const respostaEsperada = {
      itens: [],
      pagina: 1,
      tamanhoPagina: 20,
      totalItens: 0,
      totalPaginas: 0,
      temProximaPagina: false,
    };

    const spyRequisitar = jest
      .spyOn(clienteApi, 'requisitar')
      .mockResolvedValue(respostaEsperada);

    const resultado = await servicoRotas.listarRotas();

    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/rotas?pagina=1&tamanhoPagina=20', {
      metodo: 'GET',
      autenticado: false,
    });
    expect(resultado).toEqual(respostaEsperada);
  });

  it('deve consultar GET /api/v1/rotas/{id} em obterDetalhesRota', async () => {
    const detalhesEsperados = {
      id: 'rota-1',
      nome: 'Marginal Expressa',
    };

    const spyRequisitar = jest
      .spyOn(clienteApi, 'requisitar')
      .mockResolvedValue(detalhesEsperados);

    const resultado = await servicoRotas.obterDetalhesRota('rota-1');

    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/rotas/rota-1', {
      metodo: 'GET',
      autenticado: false,
    });
    expect(resultado).toEqual(detalhesEsperados);
  });
});
