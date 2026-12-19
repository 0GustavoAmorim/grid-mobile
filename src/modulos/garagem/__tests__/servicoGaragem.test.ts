import { clienteApi } from '@/compartilhado/http/clienteApi';
import { servicoGaragem } from '../servicoGaragem';

describe('servicoGaragem', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve chamar os endpoints autenticados da garagem com métodos corretos', async () => {
    const spyRequisitar = jest.spyOn(clienteApi, 'requisitar').mockResolvedValue([]);

    await servicoGaragem.listarCarros();
    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/garagem', {
      metodo: 'GET',
      autenticado: true,
    });

    await servicoGaragem.obterCarro('carro-1');
    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/garagem/carro-1', {
      metodo: 'GET',
      autenticado: true,
    });

    const dadosCadastro = {
      marca: 'Honda',
      modelo: 'Civic Si',
      ano: 2020,
      tracao: 'FWD' as const,
      potenciaCv: 206,
      pesoKg: 1320,
      preparacao: 'Original' as const,
    };
    await servicoGaragem.cadastrarCarro(dadosCadastro);
    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/garagem', {
      metodo: 'POST',
      corpo: dadosCadastro,
      autenticado: true,
    });

    await servicoGaragem.atualizarCarro('carro-1', dadosCadastro);
    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/garagem/carro-1', {
      metodo: 'PUT',
      corpo: dadosCadastro,
      autenticado: true,
    });

    await servicoGaragem.definirPrincipal('carro-1');
    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/garagem/carro-1/principal', {
      metodo: 'PATCH',
      autenticado: true,
    });

    await servicoGaragem.removerCarro('carro-1');
    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/garagem/carro-1', {
      metodo: 'DELETE',
      autenticado: true,
    });
  });

  it('deve chamar POST /api/v1/garagem/simular-classe sem exigir autenticação', async () => {
    const simulacaoMock = {
      potenciaCv: 206,
      pesoKg: 1320,
      relacaoPesoPotenciaKgPorCv: 6.41,
      relacaoPotenciaPesoCvPorTon: 156.1,
      classe: 'B' as const,
      descricaoFaixa: 'Esportivos médios',
    };
    const spyRequisitar = jest
      .spyOn(clienteApi, 'requisitar')
      .mockResolvedValue(simulacaoMock);

    const resultado = await servicoGaragem.simularClasse({
      potenciaCv: 206,
      pesoKg: 1320,
    });

    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/garagem/simular-classe', {
      metodo: 'POST',
      corpo: { potenciaCv: 206, pesoKg: 1320 },
      autenticado: false,
    });
    expect(resultado).toEqual(simulacaoMock);
  });
});
