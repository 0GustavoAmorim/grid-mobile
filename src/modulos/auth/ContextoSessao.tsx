import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { clienteApi } from '@/compartilhado/http/clienteApi';
import { armazenamentoSeguro } from '@/compartilhado/seguranca/armazenamentoSeguro';
import { DadosCadastro } from './DadosCadastro';
import { DadosLogin } from './DadosLogin';
import { Piloto } from './Piloto';
import { RespostaAutenticacao } from './RespostaAutenticacao';
import { servicoAuth } from './servicoAuth';

interface ValorContextoSessao {
  piloto: Piloto | null;
  carregandoInicial: boolean;
  estaAutenticado: boolean;
  entrar: (dados: DadosLogin) => Promise<Piloto>;
  cadastrar: (dados: DadosCadastro) => Promise<Piloto>;
  aceitarTermo: (versao?: string) => Promise<Piloto>;
  sair: () => Promise<void>;
  recarregarPerfil: () => Promise<Piloto>;
}

interface PropriedadesProvedorSessao {
  children: React.ReactNode;
}

export const ContextoSessao = createContext<ValorContextoSessao | null>(null);

const VERSAO_TERMO_PADRAO = '1.0';

/**
 * Provedor global da sessão do piloto, integrando armazenamento seguro e renovação automática de tokens.
 */
export function ProvedorSessao({ children }: PropriedadesProvedorSessao): React.JSX.Element {
  const [piloto, setPiloto] = useState<Piloto | null>(null);
  const [carregandoInicial, setCarregandoInicial] = useState<boolean>(true);
  const tokenAcessoRef = useRef<string | null>(null);

  const limparSessaoLocal = useCallback(async () => {
    tokenAcessoRef.current = null;
    setPiloto(null);
    await armazenamentoSeguro.limparTokens();
  }, []);

  const aplicarAutenticacao = useCallback(async (resposta: RespostaAutenticacao): Promise<Piloto> => {
    tokenAcessoRef.current = resposta.tokenAcesso;
    await armazenamentoSeguro.salvarTokens(resposta.tokenAcesso, resposta.refreshToken);
    setPiloto(resposta.piloto);
    return resposta.piloto;
  }, []);

  const obterTokenAtual = useCallback(async (): Promise<string | null> => {
    if (tokenAcessoRef.current) {
      return tokenAcessoRef.current;
    }

    const tokenSalvo = await armazenamentoSeguro.obterTokenAcesso();
    tokenAcessoRef.current = tokenSalvo;
    return tokenSalvo;
  }, []);

  const renovarSessao = useCallback(async (): Promise<string | null> => {
    const refreshToken = await armazenamentoSeguro.obterRefreshToken();
    if (!refreshToken) {
      return null;
    }

    const resposta = await servicoAuth.renovar(refreshToken);
    await aplicarAutenticacao(resposta);
    return resposta.tokenAcesso;
  }, [aplicarAutenticacao]);

  useEffect(() => {
    clienteApi.configurarAutenticacao({
      obterTokenAcesso: obterTokenAtual,
      renovarSessao,
      aoExpirarSessao: limparSessaoLocal,
    });

    return () => {
      clienteApi.configurarAutenticacao(null);
    };
  }, [obterTokenAtual, renovarSessao, limparSessaoLocal]);

  useEffect(() => {
    let ativo = true;

    async function hidratarSessao(): Promise<void> {
      try {
        const [tokenSalvo, refreshSalvo] = await Promise.all([
          armazenamentoSeguro.obterTokenAcesso(),
          armazenamentoSeguro.obterRefreshToken(),
        ]);

        if (!tokenSalvo && !refreshSalvo) {
          return;
        }

        tokenAcessoRef.current = tokenSalvo;
        const perfil = await servicoAuth.obterPerfilEu();

        if (ativo) {
          setPiloto(perfil);
        }
      } catch {
        if (ativo) {
          await limparSessaoLocal();
        }
      } finally {
        if (ativo) {
          setCarregandoInicial(false);
        }
      }
    }

    void hidratarSessao();

    return () => {
      ativo = false;
    };
  }, [limparSessaoLocal]);

  const entrar = useCallback(
    async (dados: DadosLogin): Promise<Piloto> => {
      const resposta = await servicoAuth.entrar(dados);
      return aplicarAutenticacao(resposta);
    },
    [aplicarAutenticacao],
  );

  const cadastrar = useCallback(
    async (dados: DadosCadastro): Promise<Piloto> => {
      const resposta = await servicoAuth.cadastrar(dados);
      return aplicarAutenticacao(resposta);
    },
    [aplicarAutenticacao],
  );

  const aceitarTermo = useCallback(async (versao = VERSAO_TERMO_PADRAO): Promise<Piloto> => {
    const perfilAtualizado = await servicoAuth.aceitarTermoSeguranca({
      aceitou: true,
      versao,
    });
    setPiloto(perfilAtualizado);
    return perfilAtualizado;
  }, []);

  const recarregarPerfil = useCallback(async (): Promise<Piloto> => {
    const perfil = await servicoAuth.obterPerfilEu();
    setPiloto(perfil);
    return perfil;
  }, []);

  const sair = useCallback(async (): Promise<void> => {
    const [refreshToken, tokenAcesso] = await Promise.all([
      armazenamentoSeguro.obterRefreshToken(),
      obterTokenAtual(),
    ]);

    await limparSessaoLocal();

    if (refreshToken) {
      try {
        await servicoAuth.sair(refreshToken, tokenAcesso ?? undefined);
      } catch {
        // Sessão local já foi encerrada com segurança; falha remota não deve prender o usuário.
      }
    }
  }, [limparSessaoLocal, obterTokenAtual]);

  const valor = useMemo<ValorContextoSessao>(
    () => ({
      piloto,
      carregandoInicial,
      estaAutenticado: piloto !== null,
      entrar,
      cadastrar,
      aceitarTermo,
      sair,
      recarregarPerfil,
    }),
    [piloto, carregandoInicial, entrar, cadastrar, aceitarTermo, sair, recarregarPerfil],
  );

  return <ContextoSessao.Provider value={valor}>{children}</ContextoSessao.Provider>;
}
