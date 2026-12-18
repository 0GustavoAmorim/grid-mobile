import { clienteApi } from '../clienteApi';
import { ErroApi } from '../ErroApi';

describe('clienteApi', () => {
  const fetchOriginal = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = fetchOriginal;
    delete process.env.EXPO_PUBLIC_API_URL;
    clienteApi.configurarAutenticacao(null);
  });

  it('deve retornar URL base padrão sem barra final quando EXPO_PUBLIC_API_URL não está definida', () => {
    const url = clienteApi.obterUrlBase();
    expect(url).toBe('http://localhost:5000');
    expect(url.endsWith('/')).toBe(false);
  });

  it('deve remover barras finais quando URL configurada possui barras no fim', () => {
    const url = clienteApi.obterUrlBase('https://api.grid.local///');
    expect(url).toBe('https://api.grid.local');
    expect(url.endsWith('/')).toBe(false);
  });

  it('deve normalizar caminho sem barra inicial ao montar a URL da requisição', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ ok: true }),
    } as Response);

    await clienteApi.requisitar('api/v1/rotas');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `${clienteApi.obterUrlBase()}/api/v1/rotas`,
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('deve fazer parse seguro de resposta JSON com sucesso', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ status: 'Healthy' }),
    } as Response);

    const resposta = await clienteApi.requisitar<{ status: string }>('/health');
    expect(resposta).toEqual({ status: 'Healthy' });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      `${clienteApi.obterUrlBase()}/health`,
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('deve enviar método POST, token Bearer e corpo JSON serializado', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      text: async () => JSON.stringify({ id: '123' }),
    } as Response);

    const resposta = await clienteApi.requisitar<{ id: string }>('api/v1/garagem', {
      metodo: 'POST',
      corpo: { modelo: 'Skyline' },
      tokenAcesso: 'jwt-token',
      cabecalhos: { 'X-Origem': 'mobile' },
    });

    expect(resposta).toEqual({ id: '123' });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:5000/api/v1/garagem',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ modelo: 'Skyline' }),
        headers: expect.objectContaining({
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: 'Bearer jwt-token',
          'X-Origem': 'mobile',
        }),
      }),
    );
  });

  it('deve retornar null para corpo vazio e texto bruto para resposta não JSON', async () => {
    globalThis.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 204,
      text: async () => '',
    } as Response);

    await expect(clienteApi.requisitar('/api/v1/auth/sair')).resolves.toBeNull();

    globalThis.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => 'Healthy',
    } as Response);

    await expect(clienteApi.requisitar('/health')).resolves.toBe('Healthy');
  });

  it('deve lançar ErroApi com codigoErro quando resposta não for ok', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () =>
        JSON.stringify({
          title: 'Não autorizado',
          detail: 'Token expirado.',
          codigoErro: 'AUTH.TOKEN_EXPIRADO',
        }),
    } as Response);

    await expect(clienteApi.requisitar('/api/v1/pilotos/eu')).rejects.toMatchObject({
      name: 'ErroApi',
      statusHttp: 401,
      codigoErro: 'AUTH.TOKEN_EXPIRADO',
    });

    try {
      await clienteApi.requisitar('/api/v1/pilotos/eu');
    } catch (erro) {
      expect(erro).toBeInstanceOf(ErroApi);
    }
  });

  it('deve lançar ErroApi de timeout quando a requisição for abortada', async () => {
    const erroAbort = new Error('Aborted');
    erroAbort.name = 'AbortError';
    globalThis.fetch = jest.fn().mockRejectedValue(erroAbort);

    await expect(
      clienteApi.requisitar('/health', { timeoutMs: 250 }),
    ).rejects.toMatchObject({
      name: 'ErroApi',
      statusHttp: 0,
      codigoErro: 'TEMPO_ESGOTADO',
    });
  });

  it('deve lançar ErroApi de rede quando fetch falhar por conectividade', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('Network request failed'));

    await expect(clienteApi.requisitar('/health')).rejects.toMatchObject({
      name: 'ErroApi',
      statusHttp: 0,
      codigoErro: 'REDE_INDISPONIVEL',
      message: 'Network request failed',
    });
  });

  it('deve renovar token uma única vez (mutex) quando múltiplas requisições autenticadas retornarem 401', async () => {
    const renovarSessao = jest.fn(async () => 'token-novo');
    const aoExpirarSessao = jest.fn();

    clienteApi.configurarAutenticacao({
      obterTokenAcesso: () => 'token-antigo',
      renovarSessao,
      aoExpirarSessao,
    });

    let chamadas = 0;
    globalThis.fetch = jest.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      chamadas += 1;
      const auth = (init?.headers as Record<string, string>)?.Authorization;
      if (auth === 'Bearer token-antigo') {
        return {
          ok: false,
          status: 401,
          text: async () => JSON.stringify({ codigoErro: 'AUTH.TOKEN_EXPIRADO' }),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ apelido: 'SennaNight' }),
      } as Response;
    });

    const [r1, r2] = await Promise.all([
      clienteApi.requisitar<{ apelido: string }>('/api/v1/pilotos/eu', { autenticado: true }),
      clienteApi.requisitar<{ apelido: string }>('/api/v1/garagem', { autenticado: true }),
    ]);

    expect(r1).toEqual({ apelido: 'SennaNight' });
    expect(r2).toEqual({ apelido: 'SennaNight' });
    expect(renovarSessao).toHaveBeenCalledTimes(1);
    expect(aoExpirarSessao).not.toHaveBeenCalled();
    expect(chamadas).toBe(4);
  });

  it('deve chamar aoExpirarSessao quando renovação falhar após 401', async () => {
    const renovarSessao = jest.fn(async () => null);
    const aoExpirarSessao = jest.fn();

    clienteApi.configurarAutenticacao({
      obterTokenAcesso: () => 'token-antigo',
      renovarSessao,
      aoExpirarSessao,
    });

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => JSON.stringify({ codigoErro: 'AUTH.TOKEN_EXPIRADO' }),
    } as Response);

    await expect(
      clienteApi.requisitar('/api/v1/pilotos/eu', { autenticado: true }),
    ).rejects.toMatchObject({ statusHttp: 401 });

    expect(renovarSessao).toHaveBeenCalledTimes(1);
    expect(aoExpirarSessao).toHaveBeenCalledTimes(1);
  });
});
