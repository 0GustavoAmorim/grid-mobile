import { ErroApi } from '../ErroApi';

describe('ErroApi', () => {
  it('deve construir erro a partir de payload RFC 7807 com codigoErro', () => {
    const erro = ErroApi.deResposta(422, {
      title: 'Dados inválidos',
      detail: 'A senha precisa ter ao menos 8 caracteres.',
      codigoErro: 'AUTH.SENHA_FRACA',
      instance: '/api/v1/auth/cadastrar',
    });

    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro.statusHttp).toBe(422);
    expect(erro.codigoErro).toBe('AUTH.SENHA_FRACA');
    expect(erro.titulo).toBe('Dados inválidos');
    expect(erro.detalhe).toBe('A senha precisa ter ao menos 8 caracteres.');
    expect(erro.instancia).toBe('/api/v1/auth/cadastrar');
    expect(erro.message).toBe('A senha precisa ter ao menos 8 caracteres.');
  });

  it('deve aplicar fallback quando payload não segue RFC 7807', () => {
    const erro = ErroApi.deResposta(503, 'Serviço indisponível');

    expect(erro.statusHttp).toBe(503);
    expect(erro.codigoErro).toBe('HTTP_503');
    expect(erro.titulo).toBe('Erro HTTP 503');
    expect(erro.detalhe).toBe('Serviço indisponível');
  });

  it('deve aplicar fallback quando corpo da resposta estiver vazio ou nulo', () => {
    const erro = ErroApi.deResposta(500, null);

    expect(erro.statusHttp).toBe(500);
    expect(erro.codigoErro).toBe('HTTP_500');
    expect(erro.titulo).toBe('Erro HTTP 500');
    expect(erro.detalhe).toBeUndefined();
    expect(erro.instancia).toBeUndefined();
    expect(erro.message).toBe('Erro HTTP 500');
  });

  it('deve construir erro de rede e timeout corretamente', () => {
    const erroTimeout = ErroApi.deRede('TEMPO_ESGOTADO', 'Timeout em /health');
    expect(erroTimeout.statusHttp).toBe(0);
    expect(erroTimeout.codigoErro).toBe('TEMPO_ESGOTADO');
    expect(erroTimeout.titulo).toBe('Tempo limite de conexão excedido');
    expect(erroTimeout.message).toBe('Timeout em /health');

    const erroRede = ErroApi.deRede('REDE_INDISPONIVEL');
    expect(erroRede.statusHttp).toBe(0);
    expect(erroRede.codigoErro).toBe('REDE_INDISPONIVEL');
    expect(erroRede.titulo).toBe('Falha de conexão com o servidor');
    expect(erroRede.message).toBe('Falha de conexão com o servidor');
  });
});
