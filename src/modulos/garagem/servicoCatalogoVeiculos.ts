import { OpcaoSeletor } from '@/compartilhado/componentes/OpcaoSeletor';
import { catalogoVeiculosFallback } from './catalogoVeiculosFallback';

interface ItemFipe {
  codigo: string | number;
  nome: string;
}

interface RespostaModelosFipe {
  modelos?: ItemFipe[];
}

const URL_FIPE_CARROS = 'https://parallelum.com.br/fipe/api/v1/carros';
const TIMEOUT_FIPE_MS = 6_000;
const ANO_MINIMO = 1950;
const ANO_MAXIMO = 2030;

let cacheMarcas: OpcaoSeletor[] | null = null;
const cacheModelos = new Map<string, OpcaoSeletor[]>();
const cacheAnos = new Map<string, OpcaoSeletor[]>();

async function buscarJsonFipe<T>(caminho: string): Promise<T> {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_FIPE_MS);

  try {
    const resposta = await fetch(`${URL_FIPE_CARROS}${caminho}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controlador.signal,
    });

    if (!resposta.ok) {
      throw new Error(`Erro FIPE HTTP ${resposta.status}`);
    }

    return (await resposta.json()) as T;
  } finally {
    clearTimeout(temporizador);
  }
}

function extrairAnoValido(item: ItemFipe): number | null {
  const codigoStr = String(item.codigo);
  if (codigoStr.startsWith('32000') || item.nome.toLowerCase().includes('zero km')) {
    return null;
  }

  const matchNome = item.nome.match(/\b(19\d{2}|20\d{2})\b/);
  const matchCodigo = codigoStr.match(/\b(19\d{2}|20\d{2})\b/);
  const bruto = matchNome?.[1] ?? matchCodigo?.[1];
  if (!bruto) {
    return null;
  }

  const ano = Number(bruto);
  if (!Number.isInteger(ano) || ano < ANO_MINIMO || ano > ANO_MAXIMO) {
    return null;
  }

  return ano;
}

function marcasFallback(): OpcaoSeletor[] {
  return catalogoVeiculosFallback.map((marca) => ({
    codigo: marca.codigo,
    rotulo: marca.nome,
  }));
}

function modelosFallback(codigoMarca: string): OpcaoSeletor[] {
  const marca = catalogoVeiculosFallback.find((item) => item.codigo === codigoMarca);
  if (!marca) {
    return [];
  }

  return marca.modelos.map((modelo) => ({
    codigo: modelo.codigo,
    rotulo: modelo.nome,
  }));
}

function anosFallback(codigoMarca: string, codigoModelo: string): OpcaoSeletor[] {
  const marca = catalogoVeiculosFallback.find((item) => item.codigo === codigoMarca);
  const modelo = marca?.modelos.find((item) => item.codigo === codigoModelo);
  if (!modelo) {
    return [];
  }

  return [...modelo.anos]
    .sort((a, b) => b - a)
    .map((ano) => ({ codigo: String(ano), rotulo: String(ano) }));
}

async function listarMarcas(): Promise<OpcaoSeletor[]> {
  if (cacheMarcas) {
    return cacheMarcas;
  }

  try {
    const dados = await buscarJsonFipe<ItemFipe[]>('/marcas');
    const opcoes = dados
      .map((item) => ({
        codigo: String(item.codigo),
        rotulo: item.nome.trim(),
      }))
      .filter((item) => item.rotulo.length > 0);

    if (opcoes.length > 0) {
      cacheMarcas = opcoes;
      return opcoes;
    }
  } catch {
    // Fallback offline abaixo
  }

  const fallback = marcasFallback();
  cacheMarcas = fallback;
  return fallback;
}

async function listarModelosPorMarca(codigoMarca: string): Promise<OpcaoSeletor[]> {
  const emCache = cacheModelos.get(codigoMarca);
  if (emCache) {
    return emCache;
  }

  if (!codigoMarca.startsWith('fb-')) {
    try {
      const dados = await buscarJsonFipe<RespostaModelosFipe>(
        `/marcas/${encodeURIComponent(codigoMarca)}/modelos`,
      );
      const opcoes = (dados.modelos ?? [])
        .map((item) => ({
          codigo: String(item.codigo),
          rotulo: item.nome.trim(),
        }))
        .filter((item) => item.rotulo.length > 0);

      if (opcoes.length > 0) {
        cacheModelos.set(codigoMarca, opcoes);
        return opcoes;
      }
    } catch {
      // Fallback offline abaixo
    }
  }

  const fallback = modelosFallback(codigoMarca);
  cacheModelos.set(codigoMarca, fallback);
  return fallback;
}

async function listarAnosPorModelo(
  codigoMarca: string,
  codigoModelo: string,
): Promise<OpcaoSeletor[]> {
  const chaveCache = `${codigoMarca}:${codigoModelo}`;
  const emCache = cacheAnos.get(chaveCache);
  if (emCache) {
    return emCache;
  }

  if (!codigoMarca.startsWith('fb-') && !codigoModelo.startsWith('fb-')) {
    try {
      const dados = await buscarJsonFipe<ItemFipe[]>(
        `/marcas/${encodeURIComponent(codigoMarca)}/modelos/${encodeURIComponent(codigoModelo)}/anos`,
      );

      const anosUnicos = new Set<number>();
      for (const item of dados) {
        const ano = extrairAnoValido(item);
        if (ano !== null) {
          anosUnicos.add(ano);
        }
      }

      const opcoes = Array.from(anosUnicos)
        .sort((a, b) => b - a)
        .map((ano) => ({ codigo: String(ano), rotulo: String(ano) }));

      if (opcoes.length > 0) {
        cacheAnos.set(chaveCache, opcoes);
        return opcoes;
      }
    } catch {
      // Fallback offline abaixo
    }
  }

  const fallback = anosFallback(codigoMarca, codigoModelo);
  cacheAnos.set(chaveCache, fallback);
  return fallback;
}

function limparCacheCatalogo(): void {
  cacheMarcas = null;
  cacheModelos.clear();
  cacheAnos.clear();
}

/**
 * Serviço de consulta ao catálogo de veículos (API FIPE com fallback offline).
 */
export const servicoCatalogoVeiculos = {
  listarMarcas,
  listarModelosPorMarca,
  listarAnosPorModelo,
  limparCacheCatalogo,
};
