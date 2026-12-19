import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { ListaParametrosRaiz } from '@/compartilhado/navegacao/TiposNavegacao';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { CarroGaragem } from '@/modulos/garagem/CarroGaragem';
import { servicoGaragem } from '@/modulos/garagem/servicoGaragem';
import { MapaRota } from './MapaRota';
import { PainelResumoRota } from './PainelResumoRota';
import { useDetalhesRota } from './useDetalhesRota';

type PropriedadesTelaDetalhesRota = NativeStackScreenProps<ListaParametrosRaiz, 'DetalhesRota'>;

/**
 * Tela de detalhes da rota com mapa em tela cheia e painel HUD compacto no rodapé.
 */
export function TelaDetalhesRota({
  navigation,
  route,
}: PropriedadesTelaDetalhesRota): React.JSX.Element {
  const { rotaId } = route.params;
  const { rota, carregando, mensagemErro, tentarNovamente } = useDetalhesRota(rotaId);
  const [carroPrincipal, setCarroPrincipal] = useState<CarroGaragem | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarCarroPrincipal(): Promise<void> {
      try {
        const carros = await servicoGaragem.listarCarros();
        if (!ativo) {
          return;
        }
        setCarroPrincipal(carros.find((carro) => carro.principal) ?? null);
      } catch {
        // Silencioso: piloto pode não ter carros cadastrados ou estar offline.
      }
    }

    void carregarCarroPrincipal();

    return () => {
      ativo = false;
    };
  }, []);

  function lidarComVoltar(): void {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('ListaRotas');
  }

  return (
    <View style={estilos.tela}>
      {rota ? <MapaRota rota={rota} mostrarLocalizacaoUsuario /> : null}

      <SafeAreaView style={estilos.camadaHud} pointerEvents="box-none">
        <View style={estilos.topo} pointerEvents="box-none">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar para a lista de rotas"
            onPress={lidarComVoltar}
            style={({ pressed }) => [estilos.botaoVoltar, pressed && estilos.pressionado]}
          >
            <Text style={estilos.textoVoltar}>← VOLTAR</Text>
          </Pressable>
        </View>

        {carregando ? (
          <View style={estilos.estadoCentral}>
            <ActivityIndicator color={cores.accentPrimario} size="small" />
            <Text style={estilos.textoCarregando}>CARREGANDO MAPA DA ROTA...</Text>
          </View>
        ) : null}

        {!carregando && mensagemErro ? (
          <View style={estilos.estadoCentral}>
            <View style={estilos.caixaErro}>
              <Text style={estilos.rotuloErro}>ERRO AO CARREGAR ROTA</Text>
              <Text style={estilos.textoErro}>{mensagemErro}</Text>
            </View>
            <BotaoTatico
              titulo="TENTAR NOVAMENTE"
              aoPressionar={() => void tentarNovamente()}
            />
          </View>
        ) : null}

        {!carregando && rota ? (
          <View style={estilos.rodape} pointerEvents="box-none">
            <PainelResumoRota
              rota={rota}
              carroPrincipal={carroPrincipal}
              aoAbrirRanking={() =>
                navigation.navigate('RankingRota', {
                  rotaId: rota.id,
                  nomeRota: rota.nome,
                })
              }
              aoIniciarDisputa={() =>
                navigation.navigate(
                  'DisputaRota',
                  carroPrincipal ? { rota, carroId: carroPrincipal.id } : { rota },
                )
              }
            />
          </View>
        ) : null}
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
  pressionado: {
    opacity: 0.85,
  },
  textoVoltar: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
  },
  estadoCentral: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacamentos.md,
  },
  textoCarregando: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  caixaErro: {
    width: '100%',
    backgroundColor: cores.superficieErroSutil,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPerigo,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.md,
    gap: espacamentos.xxs,
  },
  rotuloErro: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPerigo,
  },
  textoErro: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
  },
  rodape: {
    width: '100%',
  },
});
