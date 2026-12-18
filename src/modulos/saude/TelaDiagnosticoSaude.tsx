import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { clienteApi } from '@/compartilhado/http/clienteApi';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { servicoSaude } from './servicoSaude';
import { StatusSaude } from './StatusSaude';

type EstadoRequisicao = 'ocioso' | 'carregando' | 'sucesso' | 'erro';

/**
 * Tela inicial de diagnóstico de conectividade com a grid-api (HUD Clean Street Racing).
 */
export function TelaDiagnosticoSaude(): React.JSX.Element {
  const [estado, setEstado] = useState<EstadoRequisicao>('ocioso');
  const [resultado, setResultado] = useState<StatusSaude | null>(null);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const [codigoErro, setCodigoErro] = useState<string | null>(null);

  const executarTesteSaude = useCallback(async () => {
    setEstado('carregando');
    setMensagemErro(null);
    setCodigoErro(null);

    try {
      const dados = await servicoSaude.verificarSaude();
      setResultado(dados);
      setEstado('sucesso');
    } catch (erro) {
      setResultado(null);
      setEstado('erro');

      if (erro instanceof ErroApi) {
        setCodigoErro(erro.codigoErro);
        setMensagemErro(erro.detalhe ?? erro.titulo);
      } else {
        setCodigoErro('ERRO_INESPERADO');
        setMensagemErro('Não foi possível consultar a saúde da API.');
      }
    }
  }, []);

  useEffect(() => {
    void executarTesteSaude();
  }, [executarTesteSaude]);

  const indicadorCor =
    estado === 'sucesso'
      ? cores.accentPrimario
      : estado === 'erro'
        ? cores.accentPerigo
        : cores.accentAlerta;

  const textoSituacao =
    estado === 'carregando'
      ? 'VERIFICANDO TELEMETRIA...'
      : estado === 'sucesso'
        ? `API OPERACIONAL (${resultado?.statusTexto ?? 'OK'})`
        : estado === 'erro'
          ? 'FALHA NA CONEXÃO'
          : 'AGUARDANDO VERIFICAÇÃO';

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.marca}>GRID</Text>
        <Text style={estilos.rotuloCabecalho}>DIAGNÓSTICO DE SISTEMA // FATIA M0</Text>
      </View>

      <View style={estilos.cartaoHud}>
        <View style={estilos.linhaStatus}>
          <View style={[estilos.pontoStatus, { backgroundColor: indicadorCor }]} />
          <Text style={estilos.textoStatus}>{textoSituacao}</Text>
        </View>

        <View style={estilos.gradeMetricas}>
          <View style={estilos.blocoMetrica}>
            <Text style={estilos.rotulo}>LATÊNCIA</Text>
            <Text style={[estilos.valorLatencia, { color: indicadorCor }]}>
              {resultado ? `${resultado.latenciaMs} ms` : '-- ms'}
            </Text>
          </View>

          <View style={estilos.blocoMetrica}>
            <Text style={estilos.rotulo}>ENDPOINT</Text>
            <Text style={estilos.valorTexto}>GET /health</Text>
          </View>
        </View>

        <View style={estilos.blocoDetalhe}>
          <Text style={estilos.rotulo}>SERVIDOR CONFIGURADO</Text>
          <Text style={estilos.valorMono} numberOfLines={1}>
            {resultado?.urlApi ?? clienteApi.obterUrlBase()}
          </Text>
        </View>

        {estado === 'sucesso' && resultado ? (
          <View style={estilos.caixaSucesso}>
            <Text style={estilos.rotuloSucesso}>CONEXÃO ESTABELECIDA</Text>
            <Text style={estilos.textoDetalhe}>
              Última resposta às {resultado.verificadoEm}.
            </Text>
          </View>
        ) : null}

        {estado === 'erro' && mensagemErro ? (
          <View style={estilos.caixaErro}>
            <Text style={estilos.rotuloErro}>CÓDIGO: {codigoErro ?? 'ERRO'}</Text>
            <Text style={estilos.textoDetalhe}>{mensagemErro}</Text>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Testar conexão GET /health"
          disabled={estado === 'carregando'}
          onPress={() => void executarTesteSaude()}
          style={({ pressed }) => [
            estilos.botaoPrimario,
            pressed && estilos.botaoPressionado,
            estado === 'carregando' && estilos.botaoDesabilitado,
          ]}
        >
          {estado === 'carregando' ? (
            <ActivityIndicator color={cores.fundoBase} size="small" />
          ) : (
            <Text style={estilos.textoBotao}>TESTAR GET /HEALTH</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundoBase,
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.lg,
    justifyContent: 'center',
  },
  cabecalho: {
    marginBottom: espacamentos.lg,
  },
  marca: {
    ...tipografia.tituloHud,
    fontSize: 32,
    color: cores.textoPrimario,
    letterSpacing: 3,
  },
  rotuloCabecalho: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
    marginTop: espacamentos.xxs,
  },
  cartaoHud: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.md,
  },
  linhaStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacamentos.xs,
  },
  pontoStatus: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  textoStatus: {
    ...tipografia.subtituloHud,
    color: cores.textoPrimario,
    flex: 1,
  },
  gradeMetricas: {
    flexDirection: 'row',
    gap: espacamentos.md,
  },
  blocoMetrica: {
    flex: 1,
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
  },
  blocoDetalhe: {
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
  },
  rotulo: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
    marginBottom: espacamentos.xxs,
  },
  valorLatencia: {
    ...tipografia.valorNumerico,
  },
  valorTexto: {
    ...tipografia.valorNumericoMedio,
    color: cores.textoPrimario,
  },
  valorMono: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
    fontVariant: ['tabular-nums'],
  },
  caixaSucesso: {
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPrimario,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    backgroundColor: cores.superficieSucessoSutil,
  },
  rotuloSucesso: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
    marginBottom: espacamentos.xxs,
  },
  caixaErro: {
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPerigo,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    backgroundColor: cores.superficieErroSutil,
  },
  rotuloErro: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPerigo,
    marginBottom: espacamentos.xxs,
  },
  textoDetalhe: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
  },
  botaoPrimario: {
    backgroundColor: cores.accentPrimario,
    borderRadius: bordas.raioPequeno,
    paddingVertical: espacamentos.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  botaoPressionado: {
    opacity: 0.85,
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  textoBotao: {
    ...tipografia.botaoAcao,
    color: cores.fundoBase,
  },
});
