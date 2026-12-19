import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { ListaParametrosRaiz } from '@/compartilhado/navegacao/TiposNavegacao';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { CartaoLiderRota } from './CartaoLiderRota';
import { FiltroClasseCarro } from './FiltroClasseCarro';
import { LinhaRanking } from './LinhaRanking';
import { useRankingRota } from './useRankingRota';

type PropriedadesTelaRankingRota = NativeStackScreenProps<ListaParametrosRaiz, 'RankingRota'>;

/**
 * Tela de classificação e recorde (KOM) de uma rota, com filtro por classe de carro.
 */
export function TelaRankingRota({
  navigation,
  route,
}: PropriedadesTelaRankingRota): React.JSX.Element {
  const { rotaId, nomeRota } = route.params;
  const {
    liderRota,
    entradas,
    classeSelecionada,
    selecionarClasse,
    carregandoInicial,
    carregandoMais,
    atualizando,
    mensagemErro,
    carregarProximaPagina,
    recarregar,
    tentarNovamente,
  } = useRankingRota(rotaId);

  function lidarComVoltar(): void {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('ListaRotas');
  }

  const tituloRota = nomeRota ?? liderRota?.nomeRota ?? 'ROTA';

  function renderizarConteudo(): React.JSX.Element {
    if (carregandoInicial) {
      return (
        <View style={estilos.estadoCentral}>
          <ActivityIndicator color={cores.accentDisputa} size="small" />
          <Text style={estilos.textoCarregando}>CARREGANDO RANKING...</Text>
        </View>
      );
    }

    if (mensagemErro && entradas.length === 0) {
      return (
        <View style={estilos.estadoCentral}>
          <View style={estilos.caixaErro}>
            <Text style={estilos.rotuloErro}>ERRO AO CARREGAR RANKING</Text>
            <Text style={estilos.textoErro}>{mensagemErro}</Text>
          </View>
          <BotaoTatico
            titulo="TENTAR NOVAMENTE"
            aoPressionar={() => void tentarNovamente()}
          />
        </View>
      );
    }

    return (
      <FlatList
        data={entradas}
        keyExtractor={(item) => item.tentativaId}
        contentContainerStyle={
          entradas.length === 0 ? estilos.listaVaziaContainer : estilos.listaContainer
        }
        ListHeaderComponent={<CartaoLiderRota liderRota={liderRota} />}
        renderItem={({ item }) => <LinhaRanking entrada={item} />}
        onEndReached={() => void carregarProximaPagina()}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => void recarregar()}
            tintColor={cores.accentDisputa}
            colors={[cores.accentDisputa]}
          />
        }
        ListEmptyComponent={
          <View style={estilos.estadoVazioLista}>
            <Text style={estilos.textoVazio}>
              Nenhuma tentativa registrada para este filtro
            </Text>
          </View>
        }
        ListFooterComponent={
          carregandoMais ? (
            <View style={estilos.rodapeCarregando}>
              <ActivityIndicator color={cores.accentDisputa} size="small" />
            </View>
          ) : undefined
        }
      />
    );
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={lidarComVoltar}
          style={estilos.botaoVoltar}
        >
          <Text style={estilos.textoVoltar}>← VOLTAR</Text>
        </Pressable>

        <Text style={estilos.titulo}>RANKING</Text>
        <Text style={estilos.nomeRota} numberOfLines={1}>
          {tituloRota}
        </Text>
      </View>

      <View style={estilos.barraFiltro}>
        <FiltroClasseCarro
          classeSelecionada={classeSelecionada}
          aoSelecionarClasse={selecionarClasse}
        />
      </View>

      {renderizarConteudo()}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundoBase,
  },
  cabecalho: {
    paddingHorizontal: espacamentos.md,
    paddingTop: espacamentos.md,
    paddingBottom: espacamentos.xs,
    gap: 2,
  },
  botaoVoltar: {
    alignSelf: 'flex-start',
    paddingVertical: espacamentos.xxs,
    marginBottom: espacamentos.xs,
  },
  textoVoltar: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
  },
  titulo: {
    ...tipografia.tituloHud,
    fontSize: 24,
    color: cores.textoPrimario,
    letterSpacing: 2,
  },
  nomeRota: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  barraFiltro: {
    borderBottomWidth: bordas.larguraFina,
    borderBottomColor: cores.bordaSutil,
  },
  listaContainer: {
    padding: espacamentos.md,
    gap: espacamentos.xs,
  },
  listaVaziaContainer: {
    flexGrow: 1,
    padding: espacamentos.md,
  },
  estadoCentral: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: espacamentos.md,
    gap: espacamentos.md,
  },
  estadoVazioLista: {
    paddingVertical: espacamentos.xl,
    alignItems: 'center',
  },
  textoCarregando: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  textoVazio: {
    ...tipografia.corpo,
    color: cores.textoSecundario,
    textAlign: 'center',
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
  rodapeCarregando: {
    paddingVertical: espacamentos.md,
    alignItems: 'center',
  },
});
