import { ErroApi } from './ErroApi';

interface OpcoesRequisicao {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  corpo?: unknown;
  cabecalhos?: Record<string, string>;
  tokenAcesso?: string;
  timeoutMs?: number;
}

const TIMEOUT_PADRAO_MS = 10_000;
const URL_API_PADRAO = 'http://localhost:5000';

function obterUrlBase(urlBaseConfigurada?: string): string {
  const urlBruta = urlBaseConfigurada ?? process.env.EXPO_PUBLIC_API_URL;
  const urlConfigurada = urlBruta?.trim();
  const url = urlConfigurada && urlConfigurada.length > 0 ? urlConfigurada : URL_API_PADRAO;
  return url.replace(/\/+$/, '');
}

function montarUrl(caminho: string): string {
  const caminhoNormalizado = caminho.startsWith('/') ? caminho : `/${caminho}`;
  return `${obterUrlBase()}${caminhoNormalizado}`;
}

async function lerCorpoSeguro(resposta: Response): Promise<unknown> {
  const texto = await resposta.text();
  if (!texto || texto.trim().length === 0) {
    return null;
  }

  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return texto;
  }
}

async function requisitar<T>(caminho: string, opcoes: OpcoesRequisicao = {}): Promise<T> {
  const {
    metodo = 'GET',
    corpo,
    cabecalhos = {},
    tokenAcesso,
    timeoutMs = TIMEOUT_PADRAO_MS,
  } = opcoes;

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), timeoutMs);

  const cabecalhosFinais: Record<string, string> = {
    Accept: 'application/json',
    ...cabecalhos,
  };

  if (corpo !== undefined) {
    cabecalhosFinais['Content-Type'] = 'application/json';
  }

  if (tokenAcesso) {
    cabecalhosFinais.Authorization = `Bearer ${tokenAcesso}`;
  }

  try {
    const resposta = await fetch(montarUrl(caminho), {
      method: metodo,
      headers: cabecalhosFinais,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
      signal: controlador.signal,
    });

    const dados = await lerCorpoSeguro(resposta);

    if (!resposta.ok) {
      throw ErroApi.deResposta(resposta.status, dados);
    }

    return dados as T;
  } catch (erro) {
    if (erro instanceof ErroApi) {
      throw erro;
    }

    if (erro instanceof Error && erro.name === 'AbortError') {
      throw ErroApi.deRede(
        'TEMPO_ESGOTADO',
        `A requisição para ${caminho} excedeu ${timeoutMs} ms.`,
      );
    }

    const mensagem = erro instanceof Error ? erro.message : 'Erro desconhecido de rede.';
    throw ErroApi.deRede('REDE_INDISPONIVEL', mensagem);
  } finally {
    clearTimeout(temporizador);
  }
}

/**
 * Cliente HTTP centralizado para comunicação com a grid-api.
 */
export const clienteApi = {
  obterUrlBase,
  requisitar,
};
