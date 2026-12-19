import { useCallback, useEffect, useRef, useState } from 'react';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { DetalhesRota } from './DetalhesRota';
import { servicoRotas } from './servicoRotas';

interface EstadoDetalhesRota {
  rota: DetalhesRota | null;
  carregando: boolean;
  mensagemErro: string | null;
  tentarNovamente: () => Promise<void>;
}

/**
 * Hook para carregar os detalhes completos de uma rota pelo identificador.
 */
export function useDetalhesRota(rotaId: string): EstadoDetalhesRota {
  const [rota, setRota] = useState<DetalhesRota | null>(null);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const montadoRef = useRef<boolean>(true);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  const carregarDetalhes = useCallback(async () => {
    setCarregando(true);
    setMensagemErro(null);

    try {
      const detalhes = await servicoRotas.obterDetalhesRota(rotaId);
      if (montadoRef.current) {
        setRota(detalhes);
      }
    } catch (erro) {
      if (montadoRef.current) {
        const mensagem =
          erro instanceof ErroApi
            ? erro.detalhe ?? erro.titulo
            : 'Não foi possível carregar os detalhes da rota.';
        setMensagemErro(mensagem);
      }
    } finally {
      if (montadoRef.current) {
        setCarregando(false);
      }
    }
  }, [rotaId]);

  useEffect(() => {
    void carregarDetalhes();
  }, [carregarDetalhes]);

  return {
    rota,
    carregando,
    mensagemErro,
    tentarNovamente: carregarDetalhes,
  };
}
