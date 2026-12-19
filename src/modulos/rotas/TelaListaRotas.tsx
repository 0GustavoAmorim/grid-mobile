import React, { useState } from 'react';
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
import { CartaoRota } from './CartaoRota';
import { ResumoRota } from './ResumoRota';
import { useListaRotas } from './useListaRotas';

type PropriedadesTelaListaRotas = NativeStackScreenProps<ListaParametrosRaiz, 'ListaRotas'>;

/**
 * Tela principal do catálogo paginado de rotas competitivas do GRID.
 */
export function TelaListaRotas({ navigation }: PropriedadesTelaListaRotas): React.JSX.Element {
  const {
    rotas,
    totalItens,
    carregandoInicial,
    carregandoMais,
    atualizando,
    mensagemErro,
    carregarProximaPagina,
    recarregar,
    tentarNovamente,
  } = useListaRotas();

  const [rotaSelecionada, setRotaSelecionada] = useState<ResumoRota | null>(null);

  function renderizarConteudoCentral(): React.JSX.Element {
    if (carregandoInicial) {
      return (
        <View style={estilos.estadoCentral}>
          <ActivityIndicator color={cores.accentPrimario} size="small" />
          <Text style={estilos.textoEstado}>CARREGANDO ROTAS...</Text>
        </View>
      );
    }

    if (mensagemErro && rotas.length === 0) {
      return (
        <View style={estilos.estadoCentral}>
          <View style={estilos.caixaErro}>
            <Text style={estilos.rotuloErro}>ERRO AO CARREGAR</Text>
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
        data={rotas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          rotas.length === 0 ? estilos.listaVaziaContainer : estilos.listaContainer
        }
        renderItem={({ item }) => (
          <CartaoRota rota={item} aoSelecionar={(rota) => setRotaSelecionada(rota)} />
        )}
        onEndReached={() => void carregarProximaPagina()}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => void recarregar()}
            tintColor={cores.accentPrimario}
            colors={[cores.accentPrimario]}
          />
        }
        ListEmptyComponent={
          <View style={estilos.estadoCentral}>
            <Text style={estilos.textoVazio}>Nenhuma rota disponível no momento</Text>
          </View>
        }
        ListFooterComponent={
          carregandoMais ? (
            <View style={estilos.rodapeCarregando}>
              <ActivityIndicator color={cores.accentPrimario} size="small" />
            </View>
          ) : undefined
        }
      />
    );
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.cabecalho}>
        <View style={estilos.tituloGrupo}>
          <Text style={estilos.titulo}>ROTAS</Text>
          <Text style={estilos.contador}>{totalItens} DISPONÍVEIS</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir perfil do piloto"
          onPress={() => navigation.navigate('PerfilPiloto')}
          style={({ pressed }) => [estilos.botaoPerfil, pressed && estilos.botaoPressionado]}
        >
          <Text style={estilos.textoBotaoPerfil}>PERFIL</Text>
        </Pressable>
      </View>

      {rotaSelecionada ? (
        <View style={estilos.avisoSelecao}>
          <View style={estilos.avisoTextoGrupo}>
            <Text style={estilos.avisoTitulo} numberOfLines={1}>
              {rotaSelecionada.nome}
            </Text>
            <Text style={estilos.avisoMensagem}>
              Mapa e detalhes disponíveis na próxima etapa (M3)
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar aviso"
            onPress={() => setRotaSelecionada(null)}
          >
            <Text style={estilos.avisoFechar}>OK</Text>
          </Pressable>
        </View>
      ) : null}

      {renderizarConteudoCentral()}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundoBase,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: espacamentos.md,
    paddingTop: espacamentos.md,
    paddingBottom: espacamentos.sm,
    borderBottomWidth: bordas.larguraFina,
    borderBottomColor: cores.bordaSutil,
  },
  tituloGrupo: {
    gap: 2,
  },
  titulo: {
    ...tipografia.tituloHud,
    fontSize: 24,
    color: cores.textoPrimario,
    letterSpacing: 2,
  },
  contador: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
    fontVariant: ['tabular-nums'],
  },
  botaoPerfil: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPrimario,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.xs,
  },
  botaoPressionado: {
    opacity: 0.8,
  },
  textoBotaoPerfil: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
  },
  avisoSelecao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
    marginHorizontal: espacamentos.md,
    marginTop: espacamentos.sm,
    padding: espacamentos.sm,
    backgroundColor: cores.superficieSucessoSutil,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPrimario,
    borderRadius: bordas.raioPequeno,
  },
  avisoTextoGrupo: {
    flex: 1,
    gap: 2,
  },
  avisoTitulo: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
  },
  avisoMensagem: {
    ...tipografia.corpo,
    fontSize: 13,
    color: cores.textoPrimario,
  },
  avisoFechar: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
    paddingHorizontal: espacamentos.xs,
  },
  listaContainer: {
    padding: espacamentos.md,
    gap: espacamentos.sm,
  },
  listaVaziaContainer: {
    flexGrow: 1,
    padding: espacamentos.md,
    justifyContent: 'center',
  },
  estadoCentral: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: espacamentos.md,
    gap: espacamentos.md,
  },
  textoEstado: {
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
