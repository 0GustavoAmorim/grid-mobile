import { useCallback, useEffect, useRef, useState } from 'react';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { ResumoRota } from './ResumoRota';
import { servicoRotas } from './servicoRotas';

const TAMANHO_PAGINA_PADRAO = 20;

interface EstadoListaRotas {
  rotas: ResumoRota[];
  totalItens: number;
  carregandoInicial: boolean;
  carregandoMais: boolean;
  atualizando: boolean;
  temProximaPagina: boolean;
  mensagemErro: string | null;
  carregarProximaPagina: () => Promise<void>;
  recarregar: () => Promise<void>;
  tentarNovamente: () => Promise<void>;
}

function extrairMensagemErro(erro: unknown): string {
  if (erro instanceof ErroApi) {
    return erro.detalhe ?? erro.titulo;
  }

  return 'Não foi possível carregar as rotas.';
}

/**
 * Hook para gerenciar listagem paginada, paginação incremental e pull-to-refresh de rotas.
 */
export function useListaRotas(tamanhoPagina = TAMANHO_PAGINA_PADRAO): EstadoListaRotas {
  const [rotas, setRotas] = useState<ResumoRota[]>([]);
  const [totalItens, setTotalItens] = useState<number>(0);
  const [carregandoInicial, setCarregandoInicial] = useState<boolean>(true);
  const [carregandoMais, setCarregandoMais] = useState<boolean>(false);
  const [atualizando, setAtualizando] = useState<boolean>(false);
  const [temProximaPagina, setTemProximaPagina] = useState<boolean>(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  const paginaAtualRef = useRef<number>(0);
  const requisicaoEmAndamentoRef = useRef<boolean>(false);
  const montadoRef = useRef<boolean>(true);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  const buscarPrimeiraPagina = useCallback(
    async (modo: 'inicial' | 'atualizacao') => {
      if (requisicaoEmAndamentoRef.current) {
        return;
      }

      requisicaoEmAndamentoRef.current = true;
      setMensagemErro(null);

      if (modo === 'inicial') {
        setCarregandoInicial(true);
      } else {
        setAtualizando(true);
      }

      try {
        const resposta = await servicoRotas.listarRotas(1, tamanhoPagina);
        if (!montadoRef.current) {
          return;
        }

        paginaAtualRef.current = resposta.pagina;
        setRotas(resposta.itens);
        setTotalItens(resposta.totalItens);
        setTemProximaPagina(resposta.temProximaPagina);
      } catch (erro) {
        if (!montadoRef.current) {
          return;
        }

        setMensagemErro(extrairMensagemErro(erro));
      } finally {
        requisicaoEmAndamentoRef.current = false;
        if (montadoRef.current) {
          setCarregandoInicial(false);
          setAtualizando(false);
        }
      }
    },
    [tamanhoPagina],
  );

  useEffect(() => {
    void buscarPrimeiraPagina('inicial');
  }, [buscarPrimeiraPagina]);

  const carregarProximaPagina = useCallback(async () => {
    if (requisicaoEmAndamentoRef.current || !temProximaPagina) {
      return;
    }

    requisicaoEmAndamentoRef.current = true;
    setCarregandoMais(true);

    try {
      const proximaPagina = paginaAtualRef.current + 1;
      const resposta = await servicoRotas.listarRotas(proximaPagina, tamanhoPagina);
      if (!montadoRef.current) {
        return;
      }

      paginaAtualRef.current = resposta.pagina;
      setRotas((anteriores) => {
        const idsExistentes = new Set(anteriores.map((item) => item.id));
        const novos = resposta.itens.filter((item) => !idsExistentes.has(item.id));
        return [...anteriores, ...novos];
      });
      setTotalItens(resposta.totalItens);
      setTemProximaPagina(resposta.temProximaPagina);
    } catch (erro) {
      if (!montadoRef.current) {
        return;
      }

      setMensagemErro(extrairMensagemErro(erro));
    } finally {
      requisicaoEmAndamentoRef.current = false;
      if (montadoRef.current) {
        setCarregandoMais(false);
      }
    }
  }, [temProximaPagina, tamanhoPagina]);

  const recarregar = useCallback(async () => {
    await buscarPrimeiraPagina('atualizacao');
  }, [buscarPrimeiraPagina]);

  const tentarNovamente = useCallback(async () => {
    await buscarPrimeiraPagina('inicial');
  }, [buscarPrimeiraPagina]);

  return {
    rotas,
    totalItens,
    carregandoInicial,
    carregandoMais,
    atualizando,
    temProximaPagina,
    mensagemErro,
    carregarProximaPagina,
    recarregar,
    tentarNovamente,
  };
}
