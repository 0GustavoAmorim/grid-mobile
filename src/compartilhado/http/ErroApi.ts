interface DetalhesProblemaRfc7807 {
  type?: unknown;
  title?: unknown;
  status?: unknown;
  detail?: unknown;
  instance?: unknown;
  codigoErro?: unknown;
}

interface ParametrosErroApi {
  mensagem: string;
  statusHttp: number;
  codigoErro: string;
  titulo: string;
  detalhe?: string;
  instancia?: string;
}

/**
 * Erro padronizado de comunicação com a grid-api (compatível com RFC 7807 ProblemDetails).
 */
export class ErroApi extends Error {
  readonly statusHttp: number;
  readonly codigoErro: string;
  readonly titulo: string;
  readonly detalhe?: string;
  readonly instancia?: string;

  constructor(parametros: ParametrosErroApi) {
    super(parametros.mensagem);
    this.name = 'ErroApi';
    this.statusHttp = parametros.statusHttp;
    this.codigoErro = parametros.codigoErro;
    this.titulo = parametros.titulo;
    this.detalhe = parametros.detalhe;
    this.instancia = parametros.instancia;
    Object.setPrototypeOf(this, ErroApi.prototype);
  }

  /**
   * Constrói um ErroApi a partir de uma resposta HTTP e payload RFC 7807 (ou texto bruto).
   */
  static deResposta(statusHttp: number, corpo: unknown): ErroApi {
    const problema =
      corpo && typeof corpo === 'object' ? (corpo as DetalhesProblemaRfc7807) : {};

    const titulo =
      typeof problema.title === 'string' && problema.title.trim().length > 0
        ? problema.title
        : `Erro HTTP ${statusHttp}`;

    const detalhe =
      typeof problema.detail === 'string' && problema.detail.trim().length > 0
        ? problema.detail
        : typeof corpo === 'string' && corpo.trim().length > 0
          ? corpo
          : undefined;

    const codigoErro =
      typeof problema.codigoErro === 'string' && problema.codigoErro.trim().length > 0
        ? problema.codigoErro
        : `HTTP_${statusHttp}`;

    const instancia =
      typeof problema.instance === 'string' && problema.instance.trim().length > 0
        ? problema.instance
        : undefined;

    return new ErroApi({
      mensagem: detalhe ?? titulo,
      statusHttp,
      codigoErro,
      titulo,
      detalhe,
      instancia,
    });
  }

  /**
   * Constrói um ErroApi para falhas de conectividade ou timeout.
   */
  static deRede(codigoErro: 'REDE_INDISPONIVEL' | 'TEMPO_ESGOTADO', detalhe?: string): ErroApi {
    const titulo =
      codigoErro === 'TEMPO_ESGOTADO'
        ? 'Tempo limite de conexão excedido'
        : 'Falha de conexão com o servidor';

    return new ErroApi({
      mensagem: detalhe ?? titulo,
      statusHttp: 0,
      codigoErro,
      titulo,
      detalhe,
    });
  }
}
