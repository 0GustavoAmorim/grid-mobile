import { useCallback, useEffect, useRef, useState } from 'react';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { ClasseCarro } from '@/compartilhado/tipos/ClasseCarro';
import { EntradaRanking } from './EntradaRanking';
import { LiderRota } from './LiderRota';
import { servicoRanking } from './servicoRanking';

const TAMANHO_PAGINA_PADRAO = 20;

interface EstadoRankingRota {
  liderRota: LiderRota | null;
  entradas: EntradaRanking[];
  totalItens: number;
  classeSelecionada: ClasseCarro | null;
  selecionarClasse: (classe: ClasseCarro | null) => void;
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

  return 'Não foi possível carregar o ranking da rota.';
}

/**
 * Hook para gerenciar ranking paginado e líder da rota com filtro por classe de carro.
 */
export function useRankingRota(
  rotaId: string,
  tamanhoPagina = TAMANHO_PAGINA_PADRAO,
): EstadoRankingRota {
  const [classeSelecionada, setClasseSelecionada] = useState<ClasseCarro | null>(null);
  const [liderRota, setLiderRota] = useState<LiderRota | null>(null);
  const [entradas, setEntradas] = useState<EntradaRanking[]>([]);
  const [totalItens, setTotalItens] = useState<number>(0);
  const [carregandoInicial, setCarregandoInicial] = useState<boolean>(true);
  const [carregandoMais, setCarregandoMais] = useState<boolean>(false);
  const [atualizando, setAtualizando] = useState<boolean>(false);
  const [temProximaPagina, setTemProximaPagina] = useState<boolean>(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  const paginaAtualRef = useRef<number>(0);
  const sequenciaRequisicaoRef = useRef<number>(0);
  const paginacaoEmAndamentoRef = useRef<boolean>(false);
  const montadoRef = useRef<boolean>(true);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  const carregarPrimeiraPagina = useCallback(
    async (classe: ClasseCarro | null, modo: 'inicial' | 'atualizacao') => {
      const sequenciaAtual = ++sequenciaRequisicaoRef.current;
      paginacaoEmAndamentoRef.current = false;
      setMensagemErro(null);

      if (modo === 'inicial') {
        setCarregandoInicial(true);
        setCarregandoMais(false);
      } else {
        setAtualizando(true);
      }

      try {
        const [respostaLider, respostaRanking] = await Promise.all([
          servicoRanking.obterLiderRota(rotaId, classe),
          servicoRanking.obterRankingRota(rotaId, 1, tamanhoPagina, classe),
        ]);

        if (!montadoRef.current || sequenciaAtual !== sequenciaRequisicaoRef.current) {
          return;
        }

        paginaAtualRef.current = respostaRanking.pagina;
        setLiderRota(respostaLider);
        setEntradas(respostaRanking.itens);
        setTotalItens(respostaRanking.totalItens);
        setTemProximaPagina(respostaRanking.temProximaPagina);
      } catch (erro) {
        if (!montadoRef.current || sequenciaAtual !== sequenciaRequisicaoRef.current) {
          return;
        }

        setMensagemErro(extrairMensagemErro(erro));
      } finally {
        if (montadoRef.current && sequenciaAtual === sequenciaRequisicaoRef.current) {
          setCarregandoInicial(false);
          setAtualizando(false);
        }
      }
    },
    [rotaId, tamanhoPagina],
  );

  useEffect(() => {
    void carregarPrimeiraPagina(classeSelecionada, 'inicial');
  }, [carregarPrimeiraPagina, classeSelecionada]);

  const carregarProximaPagina = useCallback(async () => {
    if (
      paginacaoEmAndamentoRef.current ||
      carregandoInicial ||
      !temProximaPagina
    ) {
      return;
    }

    const sequenciaAtual = sequenciaRequisicaoRef.current;
    paginacaoEmAndamentoRef.current = true;
    setCarregandoMais(true);

    try {
      const proximaPagina = paginaAtualRef.current + 1;
      const resposta = await servicoRanking.obterRankingRota(
        rotaId,
        proximaPagina,
        tamanhoPagina,
        classeSelecionada,
      );

      if (!montadoRef.current || sequenciaAtual !== sequenciaRequisicaoRef.current) {
        return;
      }

      paginaAtualRef.current = resposta.pagina;
      setEntradas((anteriores) => {
        const idsExistentes = new Set(anteriores.map((item) => item.tentativaId));
        const novos = resposta.itens.filter((item) => !idsExistentes.has(item.tentativaId));
        return [...anteriores, ...novos];
      });
      setTotalItens(resposta.totalItens);
      setTemProximaPagina(resposta.temProximaPagina);
    } catch (erro) {
      if (!montadoRef.current || sequenciaAtual !== sequenciaRequisicaoRef.current) {
        return;
      }

      setMensagemErro(extrairMensagemErro(erro));
    } finally {
      paginacaoEmAndamentoRef.current = false;
      if (montadoRef.current && sequenciaAtual === sequenciaRequisicaoRef.current) {
        setCarregandoMais(false);
      }
    }
  }, [rotaId, tamanhoPagina, classeSelecionada, carregandoInicial, temProximaPagina]);

  const selecionarClasse = useCallback((classe: ClasseCarro | null) => {
    setClasseSelecionada(classe);
  }, []);

  const recarregar = useCallback(async () => {
    await carregarPrimeiraPagina(classeSelecionada, 'atualizacao');
  }, [carregarPrimeiraPagina, classeSelecionada]);

  const tentarNovamente = useCallback(async () => {
    await carregarPrimeiraPagina(classeSelecionada, 'inicial');
  }, [carregarPrimeiraPagina, classeSelecionada]);

  return {
    liderRota,
    entradas,
    totalItens,
    classeSelecionada,
    selecionarClasse,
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
