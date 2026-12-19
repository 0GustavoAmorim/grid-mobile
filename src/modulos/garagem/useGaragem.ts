import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { CarroGaragem } from './CarroGaragem';
import { servicoGaragem } from './servicoGaragem';

interface EstadoGaragem {
  carros: CarroGaragem[];
  carroPrincipal: CarroGaragem | null;
  carregando: boolean;
  atualizando: boolean;
  processandoId: string | null;
  mensagemErro: string | null;
  recarregar: () => Promise<void>;
  definirPrincipal: (id: string) => Promise<void>;
  removerCarro: (id: string) => Promise<void>;
}

function extrairMensagemErro(erro: unknown, padrao: string): string {
  if (erro instanceof ErroApi) {
    return erro.detalhe ?? erro.titulo;
  }

  return padrao;
}

/**
 * Hook para gerenciar a lista de carros da garagem do piloto autenticado.
 */
export function useGaragem(): EstadoGaragem {
  const [carros, setCarros] = useState<CarroGaragem[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [atualizando, setAtualizando] = useState<boolean>(false);
  const [processandoId, setProcessandoId] = useState<string | null>(null);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const montadoRef = useRef<boolean>(true);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  const carregar = useCallback(async (modo: 'inicial' | 'atualizacao') => {
    setMensagemErro(null);
    if (modo === 'inicial') {
      setCarregando(true);
    } else {
      setAtualizando(true);
    }

    try {
      const lista = await servicoGaragem.listarCarros();
      if (montadoRef.current) {
        setCarros(lista);
      }
    } catch (erro) {
      if (montadoRef.current) {
        setMensagemErro(
          extrairMensagemErro(erro, 'Não foi possível carregar os carros da garagem.'),
        );
      }
    } finally {
      if (montadoRef.current) {
        setCarregando(false);
        setAtualizando(false);
      }
    }
  }, []);

  useEffect(() => {
    void carregar('inicial');
  }, [carregar]);

  const recarregar = useCallback(async () => {
    await carregar('atualizacao');
  }, [carregar]);

  const definirPrincipal = useCallback(async (id: string) => {
    setProcessandoId(id);
    setMensagemErro(null);

    try {
      await servicoGaragem.definirPrincipal(id);
      if (montadoRef.current) {
        setCarros((anteriores) =>
          anteriores.map((carro) => ({
            ...carro,
            principal: carro.id === id,
          })),
        );
      }
    } catch (erro) {
      if (montadoRef.current) {
        setMensagemErro(
          extrairMensagemErro(erro, 'Não foi possível definir o carro principal.'),
        );
      }
    } finally {
      if (montadoRef.current) {
        setProcessandoId(null);
      }
    }
  }, []);

  const removerCarro = useCallback(async (id: string) => {
    setProcessandoId(id);
    setMensagemErro(null);

    try {
      await servicoGaragem.removerCarro(id);
      if (montadoRef.current) {
        setCarros((anteriores) => anteriores.filter((carro) => carro.id !== id));
      }
    } catch (erro) {
      if (montadoRef.current) {
        setMensagemErro(extrairMensagemErro(erro, 'Não foi possível remover o carro.'));
      }
    } finally {
      if (montadoRef.current) {
        setProcessandoId(null);
      }
    }
  }, []);

  const carroPrincipal = useMemo(
    () => carros.find((carro) => carro.principal) ?? null,
    [carros],
  );

  return {
    carros,
    carroPrincipal,
    carregando,
    atualizando,
    processandoId,
    mensagemErro,
    recarregar,
    definirPrincipal,
    removerCarro,
  };
}
