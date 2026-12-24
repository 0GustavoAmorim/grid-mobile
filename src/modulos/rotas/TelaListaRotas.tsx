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
import { CartaoRota } from './CartaoRota';
import { FiltroRaioProximidade } from './FiltroRaioProximidade';
import { useListaRotas } from './useListaRotas';

type PropriedadesTelaListaRotas = NativeStackScreenProps<ListaParametrosRaiz, 'ListaRotas'>;

/**
 * Tela principal do catálogo paginado de rotas competitivas do GRID.
 */
export function TelaListaRotas({ navigation }: PropriedadesTelaListaRotas): React.JSX.Element {
  const {
    rotas,
    totalItens,
    raioKmSelecionado,
    carregandoLocalizacao,
    avisoLocalizacao,
    carregandoInicial,
    carregandoMais,
    atualizando,
    mensagemErro,
    selecionarRaioKm,
    carregarProximaPagina,
    recarregar,
    tentarNovamente,
  } = useListaRotas();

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
          <CartaoRota
            rota={item}
            aoSelecionar={(rota) => navigation.navigate('DetalhesRota', { rotaId: rota.id })}
          />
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

        <View style={estilos.acoesCabecalho}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir garagem"
            onPress={() => navigation.navigate('Garagem')}
            style={({ pressed }) => [estilos.botaoGaragem, pressed && estilos.botaoPressionado]}
          >
            <Text style={estilos.textoBotaoGaragem}>GARAGEM</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir perfil do piloto"
            onPress={() => navigation.navigate('PerfilPiloto')}
            style={({ pressed }) => [estilos.botaoPerfil, pressed && estilos.botaoPressionado]}
          >
            <Text style={estilos.textoBotaoPerfil}>PERFIL</Text>
          </Pressable>
        </View>
      </View>

      <FiltroRaioProximidade
        raioKmSelecionado={raioKmSelecionado}
        carregandoLocalizacao={carregandoLocalizacao}
        aoSelecionarRaioKm={(raioKm) => void selecionarRaioKm(raioKm)}
      />

      {avisoLocalizacao ? (
        <View style={estilos.avisoLocalizacao}>
          <Text style={estilos.textoAvisoLocalizacao}>{avisoLocalizacao}</Text>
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
  acoesCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacamentos.xs,
  },
  botaoGaragem: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.xs,
  },
  textoBotaoGaragem: {
    ...tipografia.rotuloPequeno,
    color: cores.textoPrimario,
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
  avisoLocalizacao: {
    marginHorizontal: espacamentos.md,
    marginTop: espacamentos.sm,
    padding: espacamentos.sm,
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentAlerta,
    borderRadius: bordas.raioPequeno,
  },
  textoAvisoLocalizacao: {
    ...tipografia.corpo,
    fontSize: 12,
    color: cores.accentAlerta,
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
