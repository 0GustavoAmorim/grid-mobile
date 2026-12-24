import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { CoordenadaGeografica } from '@/compartilhado/tipos/CoordenadaGeografica';
import { FiltroProximidade } from './FiltroProximidade';
import { ResumoRota } from './ResumoRota';
import { servicoRotas } from './servicoRotas';

const TAMANHO_PAGINA_PADRAO = 20;

interface EstadoListaRotas {
  rotas: ResumoRota[];
  totalItens: number;
  raioKmSelecionado: number | null;
  carregandoLocalizacao: boolean;
  avisoLocalizacao: string | null;
  carregandoInicial: boolean;
  carregandoMais: boolean;
  atualizando: boolean;
  temProximaPagina: boolean;
  mensagemErro: string | null;
  selecionarRaioKm: (raioKm: number | null) => Promise<void>;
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
 * Hook para gerenciar listagem paginada, filtro por proximidade e pull-to-refresh de rotas.
 */
export function useListaRotas(tamanhoPagina = TAMANHO_PAGINA_PADRAO): EstadoListaRotas {
  const [rotas, setRotas] = useState<ResumoRota[]>([]);
  const [totalItens, setTotalItens] = useState<number>(0);
  const [raioKmSelecionado, setRaioKmSelecionado] = useState<number | null>(null);
  const [carregandoLocalizacao, setCarregandoLocalizacao] = useState<boolean>(false);
  const [avisoLocalizacao, setAvisoLocalizacao] = useState<string | null>(null);
  const [carregandoInicial, setCarregandoInicial] = useState<boolean>(true);
  const [carregandoMais, setCarregandoMais] = useState<boolean>(false);
  const [atualizando, setAtualizando] = useState<boolean>(false);
  const [temProximaPagina, setTemProximaPagina] = useState<boolean>(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  const paginaAtualRef = useRef<number>(0);
  const sequenciaRequisicaoRef = useRef<number>(0);
  const paginacaoEmAndamentoRef = useRef<boolean>(false);
  const localizacaoCacheRef = useRef<CoordenadaGeografica | null>(null);
  const raioAtualRef = useRef<number | null>(null);
  const montadoRef = useRef<boolean>(true);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  const montarFiltroProximidade = useCallback(
    (raioKm: number | null): FiltroProximidade | null => {
      if (raioKm === null || !localizacaoCacheRef.current) {
        return null;
      }

      return {
        latitude: localizacaoCacheRef.current.latitude,
        longitude: localizacaoCacheRef.current.longitude,
        raioKm,
      };
    },
    [],
  );

  const buscarPrimeiraPagina = useCallback(
    async (raioKm: number | null, modo: 'inicial' | 'atualizacao') => {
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
        const proximidade = montarFiltroProximidade(raioKm);
        const resposta = await servicoRotas.listarRotas(1, tamanhoPagina, proximidade);
        if (!montadoRef.current || sequenciaAtual !== sequenciaRequisicaoRef.current) {
          return;
        }

        paginaAtualRef.current = resposta.pagina;
        setRotas(resposta.itens);
        setTotalItens(resposta.totalItens);
        setTemProximaPagina(resposta.temProximaPagina);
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
    [tamanhoPagina, montarFiltroProximidade],
  );

  useEffect(() => {
    void buscarPrimeiraPagina(null, 'inicial');
  }, [buscarPrimeiraPagina]);

  const selecionarRaioKm = useCallback(
    async (raioKm: number | null) => {
      setAvisoLocalizacao(null);

      if (raioKm === null) {
        raioAtualRef.current = null;
        setRaioKmSelecionado(null);
        await buscarPrimeiraPagina(null, 'inicial');
        return;
      }

      if (!localizacaoCacheRef.current) {
        setCarregandoLocalizacao(true);
        try {
          const permissao = await Location.requestForegroundPermissionsAsync();
          if (!montadoRef.current) {
            return;
          }

          if (permissao.status !== 'granted') {
            setAvisoLocalizacao(
              'Permissão de localização negada. Exibindo todas as rotas.',
            );
            return;
          }

          const posicao = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          if (!montadoRef.current) {
            return;
          }

          localizacaoCacheRef.current = {
            latitude: posicao.coords.latitude,
            longitude: posicao.coords.longitude,
          };
        } catch {
          if (montadoRef.current) {
            setAvisoLocalizacao(
              'Não foi possível obter sua localização. Exibindo todas as rotas.',
            );
          }
          return;
        } finally {
          if (montadoRef.current) {
            setCarregandoLocalizacao(false);
          }
        }
      }

      raioAtualRef.current = raioKm;
      setRaioKmSelecionado(raioKm);
      await buscarPrimeiraPagina(raioKm, 'inicial');
    },
    [buscarPrimeiraPagina],
  );

  const carregarProximaPagina = useCallback(async () => {
    if (paginacaoEmAndamentoRef.current || carregandoInicial || !temProximaPagina) {
      return;
    }

    const sequenciaAtual = sequenciaRequisicaoRef.current;
    paginacaoEmAndamentoRef.current = true;
    setCarregandoMais(true);

    try {
      const proximaPagina = paginaAtualRef.current + 1;
      const proximidade = montarFiltroProximidade(raioAtualRef.current);
      const resposta = await servicoRotas.listarRotas(
        proximaPagina,
        tamanhoPagina,
        proximidade,
      );
      if (!montadoRef.current || sequenciaAtual !== sequenciaRequisicaoRef.current) {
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
  }, [carregandoInicial, temProximaPagina, tamanhoPagina, montarFiltroProximidade]);

  const recarregar = useCallback(async () => {
    await buscarPrimeiraPagina(raioAtualRef.current, 'atualizacao');
  }, [buscarPrimeiraPagina]);

  const tentarNovamente = useCallback(async () => {
    await buscarPrimeiraPagina(raioAtualRef.current, 'inicial');
  }, [buscarPrimeiraPagina]);

  return {
    rotas,
    totalItens,
    raioKmSelecionado,
    carregandoLocalizacao,
    avisoLocalizacao,
    carregandoInicial,
    carregandoMais,
    atualizando,
    temProximaPagina,
    mensagemErro,
    selecionarRaioKm,
    carregarProximaPagina,
    recarregar,
    tentarNovamente,
  };
}
