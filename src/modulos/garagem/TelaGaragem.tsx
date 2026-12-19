import React, { useCallback, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { ListaParametrosRaiz } from '@/compartilhado/navegacao/TiposNavegacao';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { CartaoCarroGaragem } from './CartaoCarroGaragem';
import { useGaragem } from './useGaragem';

type PropriedadesTelaGaragem = NativeStackScreenProps<ListaParametrosRaiz, 'Garagem'>;

/**
 * Tela de gerenciamento da garagem do piloto com seleção de veículo principal.
 */
export function TelaGaragem({ navigation }: PropriedadesTelaGaragem): React.JSX.Element {
  const {
    carros,
    carregando,
    atualizando,
    processandoId,
    mensagemErro,
    recarregar,
    definirPrincipal,
    removerCarro,
  } = useGaragem();

  const primeiroFocoRef = useRef<boolean>(true);

  useFocusEffect(
    useCallback(() => {
      if (primeiroFocoRef.current) {
        primeiroFocoRef.current = false;
        return;
      }

      void recarregar();
    }, [recarregar]),
  );

  function lidarComVoltar(): void {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('ListaRotas');
  }

  function renderizarConteudo(): React.JSX.Element {
    if (carregando) {
      return (
        <View style={estilos.estadoCentral}>
          <ActivityIndicator color={cores.accentPrimario} size="small" />
          <Text style={estilos.textoCarregando}>CARREGANDO GARAGEM...</Text>
        </View>
      );
    }

    if (mensagemErro && carros.length === 0) {
      return (
        <View style={estilos.estadoCentral}>
          <View style={estilos.caixaErro}>
            <Text style={estilos.rotuloErro}>ERRO NA GARAGEM</Text>
            <Text style={estilos.textoErro}>{mensagemErro}</Text>
          </View>
          <BotaoTatico titulo="TENTAR NOVAMENTE" aoPressionar={() => void recarregar()} />
        </View>
      );
    }

    return (
      <FlatList
        data={carros}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          carros.length === 0 ? estilos.listaVaziaContainer : estilos.listaContainer
        }
        renderItem={({ item }) => (
          <CartaoCarroGaragem
            carro={item}
            processando={processandoId === item.id}
            aoDefinirPrincipal={(id) => void definirPrincipal(id)}
            aoEditar={(carro) => navigation.navigate('FormularioCarro', { carro })}
            aoRemover={(id) => void removerCarro(id)}
          />
        )}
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
            <Text style={estilos.textoVazio}>
              Nenhum veículo cadastrado na sua garagem.
            </Text>
            <BotaoTatico
              titulo="CADASTRAR PRIMEIRO CARRO"
              aoPressionar={() => navigation.navigate('FormularioCarro')}
            />
          </View>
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

        <View style={estilos.linhaTitulo}>
          <Text style={estilos.titulo}>GARAGEM</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cadastrar novo carro"
            onPress={() => navigation.navigate('FormularioCarro')}
            style={estilos.botaoNovo}
          >
            <Text style={estilos.textoBotaoNovo}>+ NOVO CARRO</Text>
          </Pressable>
        </View>
      </View>

      {mensagemErro && carros.length > 0 ? (
        <View style={estilos.avisoErroInline}>
          <Text style={estilos.textoErro}>{mensagemErro}</Text>
        </View>
      ) : null}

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
    paddingBottom: espacamentos.sm,
    borderBottomWidth: bordas.larguraFina,
    borderBottomColor: cores.bordaSutil,
    gap: espacamentos.xs,
  },
  botaoVoltar: {
    alignSelf: 'flex-start',
    paddingVertical: espacamentos.xxs,
  },
  textoVoltar: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
  },
  linhaTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
  },
  titulo: {
    ...tipografia.tituloHud,
    fontSize: 24,
    color: cores.textoPrimario,
    letterSpacing: 2,
  },
  botaoNovo: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPrimario,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.xs,
  },
  textoBotaoNovo: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
  },
  avisoErroInline: {
    marginHorizontal: espacamentos.md,
    marginTop: espacamentos.sm,
    backgroundColor: cores.superficieErroSutil,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPerigo,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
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
});
