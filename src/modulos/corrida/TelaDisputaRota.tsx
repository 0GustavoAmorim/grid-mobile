import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { ListaParametrosRaiz } from '@/compartilhado/navegacao/TiposNavegacao';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { formatarDistancia } from '@/compartilhado/utilitarios/formatadorDistancia';
import { MapaRota } from '@/modulos/rotas/MapaRota';
import { CartaoVereditoTentativa } from './CartaoVereditoTentativa';
import { HudCronometroTopo } from './HudCronometroTopo';
import { HudVelocimetro } from './HudVelocimetro';
import { useGravadorCorrida } from './useGravadorCorrida';

type PropriedadesTelaDisputaRota = NativeStackScreenProps<ListaParametrosRaiz, 'DisputaRota'>;

/**
 * Tela de disputa cronometrada em Modo Foco Total com gravação GPS 1Hz e veredito.
 */
export function TelaDisputaRota({
  navigation,
  route,
}: PropriedadesTelaDisputaRota): React.JSX.Element {
  const { rota, carroId } = route.params;
  const {
    estado,
    tempoDecorridoMs,
    velocidadeAtualKmh,
    distanciaLargadaMetros,
    distanciaRestanteMetros,
    dentroCercaLargada,
    progresso,
    quantidadePontos,
    posicaoAtual,
    rastroPercorrido,
    tentativaVeredito,
    mensagemErro,
    iniciarDisputaManual,
    finalizarDisputa,
    abortarDisputa,
    tentarReenviar,
    reiniciarFluxo,
    solicitarPermissaoNovamente,
  } = useGravadorCorrida(rota, carroId);

  const [confirmandoAborto, setConfirmandoAborto] = useState(false);

  function lidarComVoltar(): void {
    abortarDisputa();
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('ListaRotas');
  }

  function lidarComAbortar(): void {
    if (!confirmandoAborto) {
      setConfirmandoAborto(true);
      return;
    }

    setConfirmandoAborto(false);
    lidarComVoltar();
  }

  return (
    <View style={estilos.tela}>
      <MapaRota
        rota={rota}
        posicaoPiloto={posicaoAtual}
        rastroPercorrido={rastroPercorrido}
        seguirPiloto={estado === 'em_disputa' || estado === 'aguardando_largada'}
        mostrarLocalizacaoUsuario={!posicaoAtual}
      />

      <SafeAreaView style={estilos.camadaHud} pointerEvents="box-none">
        {estado === 'em_disputa' ? (
          <>
            <HudCronometroTopo
              tempoDecorridoMs={tempoDecorridoMs}
              distanciaRestanteMetros={distanciaRestanteMetros}
              progresso={progresso}
            />

            <View style={estilos.rodapeDisputa} pointerEvents="box-none">
              <HudVelocimetro velocidadeKmh={velocidadeAtualKmh} />

              <View style={estilos.acoesDisputa}>
                {quantidadePontos >= 2 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Finalizar tentativa"
                    onPress={() => void finalizarDisputa()}
                    style={estilos.botaoFinalizar}
                  >
                    <Text style={estilos.textoFinalizar}>FINALIZAR</Text>
                  </Pressable>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    confirmandoAborto ? 'Confirmar aborto da disputa' : 'Abortar disputa'
                  }
                  onPress={lidarComAbortar}
                  style={[
                    estilos.botaoAbortar,
                    confirmandoAborto && estilos.botaoAbortarConfirmar,
                  ]}
                >
                  <Text style={estilos.textoAbortar}>
                    {confirmandoAborto ? 'CONFIRMAR ABORTO' : 'ABORTAR'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </>
        ) : (
          <>
            <View style={estilos.topo} pointerEvents="box-none">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Voltar"
                onPress={lidarComVoltar}
                style={estilos.botaoVoltar}
              >
                <Text style={estilos.textoVoltar}>← VOLTAR</Text>
              </Pressable>
            </View>

            {estado === 'aguardando_permissao' ? (
              <View style={estilos.painelStatus}>
                <ActivityIndicator color={cores.accentPrimario} size="small" />
                <Text style={estilos.textoStatus}>SOLICITANDO PERMISSÃO DE GPS...</Text>
              </View>
            ) : null}

            {estado === 'permissao_negada' ? (
              <View style={estilos.painelStatus}>
                <Text style={estilos.tituloEstado}>GPS NECESSÁRIO</Text>
                <Text style={estilos.descricaoEstado}>
                  Autorize o acesso à localização para cronometrar e validar sua tentativa.
                </Text>
                <BotaoTatico
                  titulo="PERMITIR LOCALIZAÇÃO"
                  aoPressionar={() => void solicitarPermissaoNovamente()}
                />
              </View>
            ) : null}

            {estado === 'aguardando_largada' ? (
              <View style={estilos.painelStatus}>
                <Text style={estilos.rotuloDisputa}>AGUARDANDO LARGADA</Text>
                <Text style={estilos.nomeRota} numberOfLines={1}>
                  {rota.nome}
                </Text>
                <Text style={estilos.descricaoEstado}>
                  {dentroCercaLargada
                    ? 'Dentro da cerca de largada!'
                    : distanciaLargadaMetros !== null
                      ? `Distância até a largada: ${formatarDistancia(distanciaLargadaMetros)}`
                      : 'Obtendo sinal de GPS...'}
                </Text>
                <BotaoTatico
                  titulo="LARGAR AGORA"
                  variante="disputa"
                  aoPressionar={iniciarDisputaManual}
                />
              </View>
            ) : null}

            {estado === 'enviando' ? (
              <View style={estilos.painelStatus}>
                <ActivityIndicator color={cores.accentPrimario} size="small" />
                <Text style={estilos.textoStatus}>ENVIANDO TELEMETRIA...</Text>
              </View>
            ) : null}

            {estado === 'veredito' && tentativaVeredito ? (
              <CartaoVereditoTentativa
                tentativa={tentativaVeredito}
                aoVerRanking={() =>
                  navigation.replace('RankingRota', {
                    rotaId: rota.id,
                    nomeRota: rota.nome,
                  })
                }
                aoTentarNovamente={() => {
                  setConfirmandoAborto(false);
                  void reiniciarFluxo();
                }}
                aoVoltar={lidarComVoltar}
              />
            ) : null}

            {estado === 'erro' ? (
              <View style={estilos.painelStatus}>
                <Text style={estilos.tituloErro}>FALHA NO ENVIO</Text>
                <Text style={estilos.descricaoEstado}>
                  {mensagemErro ?? 'Não foi possível registrar a tentativa.'}
                </Text>
                <BotaoTatico
                  titulo="TENTAR REENVIAR"
                  aoPressionar={() => void tentarReenviar()}
                />
              </View>
            ) : null}
          </>
        )}
      </SafeAreaView>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundoBase,
  },
  camadaHud: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.sm,
  },
  topo: {
    alignItems: 'flex-start',
  },
  botaoVoltar: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.xs,
  },
  textoVoltar: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
  },
  rodapeDisputa: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  acoesDisputa: {
    alignItems: 'flex-end',
    gap: espacamentos.xs,
  },
  botaoFinalizar: {
    backgroundColor: cores.accentPrimario,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.sm,
  },
  textoFinalizar: {
    ...tipografia.botaoAcao,
    color: cores.fundoBase,
  },
  botaoAbortar: {
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.sm,
  },
  botaoAbortarConfirmar: {
    borderColor: cores.accentPerigo,
    backgroundColor: cores.superficieErroSutil,
  },
  textoAbortar: {
    ...tipografia.rotuloPequeno,
    color: cores.textoPrimario,
  },
  painelStatus: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.sm,
  },
  textoStatus: {
    ...tipografia.rotuloPequeno,
    color: cores.textoPrimario,
    textAlign: 'center',
  },
  tituloEstado: {
    ...tipografia.tituloHud,
    fontSize: 18,
    color: cores.accentAlerta,
  },
  tituloErro: {
    ...tipografia.tituloHud,
    fontSize: 18,
    color: cores.accentPerigo,
  },
  rotuloDisputa: {
    ...tipografia.rotuloPequeno,
    color: cores.accentDisputa,
  },
  nomeRota: {
    ...tipografia.tituloHud,
    fontSize: 18,
    color: cores.textoPrimario,
  },
  descricaoEstado: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
    fontVariant: ['tabular-nums'],
  },
});
