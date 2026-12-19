import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { OpcaoSeletor } from './OpcaoSeletor';

interface PropriedadesSeletorBuscavelHud {
  rotulo: string;
  placeholder: string;
  valorSelecionado: string | null;
  opcoes: readonly OpcaoSeletor[];
  aoSelecionar: (opcao: OpcaoSeletor) => void;
  desabilitado?: boolean;
  carregando?: boolean;
  mensagemErro?: string | null;
}

function normalizarTextoBusca(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Seletor HUD com modal escuro e filtro em tempo real sem entrada de texto livre.
 */
export function SeletorBuscavelHud({
  rotulo,
  placeholder,
  valorSelecionado,
  opcoes,
  aoSelecionar,
  desabilitado = false,
  carregando = false,
  mensagemErro,
}: PropriedadesSeletorBuscavelHud): React.JSX.Element {
  const [modalVisivel, setModalVisivel] = useState(false);
  const [termoBusca, setTermoBusca] = useState('');

  const opcoesFiltradas = useMemo(() => {
    const buscaNormalizada = normalizarTextoBusca(termoBusca);
    if (!buscaNormalizada) {
      return opcoes;
    }

    return opcoes.filter((opcao) =>
      normalizarTextoBusca(opcao.rotulo).includes(buscaNormalizada),
    );
  }, [opcoes, termoBusca]);

  function fecharModal(): void {
    setModalVisivel(false);
    setTermoBusca('');
  }

  function lidarComSelecao(opcao: OpcaoSeletor): void {
    aoSelecionar(opcao);
    fecharModal();
  }

  const corBorda = mensagemErro ? cores.accentPerigo : cores.bordaSutil;

  return (
    <View style={estilos.container}>
      <Text style={estilos.rotulo}>{rotulo}</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${rotulo}: ${valorSelecionado ?? placeholder}`}
        accessibilityState={{ disabled: desabilitado }}
        disabled={desabilitado}
        onPress={() => setModalVisivel(true)}
        style={[
          estilos.campo,
          { borderColor: corBorda },
          desabilitado && estilos.campoDesabilitado,
        ]}
      >
        <Text
          style={[
            estilos.textoCampo,
            !valorSelecionado && estilos.textoPlaceholder,
          ]}
          numberOfLines={1}
        >
          {valorSelecionado ?? placeholder}
        </Text>

        {carregando ? (
          <ActivityIndicator color={cores.accentPrimario} size="small" />
        ) : (
          <Text style={estilos.seta}>▾</Text>
        )}
      </Pressable>

      {mensagemErro ? <Text style={estilos.erro}>{mensagemErro}</Text> : null}

      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModal}
      >
        <View style={estilos.sobreposicao}>
          <View style={estilos.painelModal}>
            <View style={estilos.topoModal}>
              <Text style={estilos.tituloModal}>{rotulo}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={fecharModal}
                style={estilos.botaoFechar}
              >
                <Text style={estilos.textoFechar}>FECHAR</Text>
              </Pressable>
            </View>

            <TextInput
              autoFocus
              placeholder="Digite para filtrar..."
              placeholderTextColor={cores.textoSecundario}
              selectionColor={cores.accentPrimario}
              value={termoBusca}
              onChangeText={setTermoBusca}
              style={estilos.entradaBusca}
            />

            <FlatList
              data={opcoesFiltradas}
              keyExtractor={(item) => item.codigo}
              keyboardShouldPersistTaps="handled"
              style={estilos.lista}
              renderItem={({ item }) => {
                const selecionado = item.rotulo === valorSelecionado;
                return (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => lidarComSelecao(item)}
                    style={[estilos.itemLista, selecionado && estilos.itemSelecionado]}
                  >
                    <Text
                      style={[
                        estilos.textoItem,
                        selecionado && estilos.textoItemSelecionado,
                      ]}
                    >
                      {item.rotulo}
                    </Text>
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                <View style={estilos.estadoVazio}>
                  <Text style={estilos.textoVazio}>Nenhuma opção encontrada</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    gap: espacamentos.xxs,
  },
  rotulo: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderRadius: bordas.raioPadrao,
    paddingHorizontal: espacamentos.sm,
    minHeight: 46,
    gap: espacamentos.sm,
  },
  campoDesabilitado: {
    opacity: 0.5,
  },
  textoCampo: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
    flex: 1,
  },
  textoPlaceholder: {
    color: cores.textoSecundario,
  },
  seta: {
    ...tipografia.corpo,
    color: cores.accentPrimario,
  },
  erro: {
    ...tipografia.corpo,
    fontSize: 12,
    lineHeight: 16,
    color: cores.accentPerigo,
  },
  sobreposicao: {
    flex: 1,
    backgroundColor: cores.superficieVidro,
    justifyContent: 'center',
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.xl,
  },
  painelModal: {
    maxHeight: '80%',
    backgroundColor: cores.fundoBase,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.sm,
  },
  topoModal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloModal: {
    ...tipografia.subtituloHud,
    color: cores.textoPrimario,
  },
  botaoFechar: {
    paddingVertical: espacamentos.xxs,
    paddingHorizontal: espacamentos.xs,
  },
  textoFechar: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
  },
  entradaBusca: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPrimario,
    borderRadius: bordas.raioPadrao,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.sm,
    color: cores.textoPrimario,
    ...tipografia.corpo,
    minHeight: 44,
  },
  lista: {
    flexGrow: 0,
  },
  itemLista: {
    paddingVertical: espacamentos.sm,
    paddingHorizontal: espacamentos.sm,
    borderBottomWidth: bordas.larguraFina,
    borderBottomColor: cores.bordaSutil,
  },
  itemSelecionado: {
    backgroundColor: cores.superficieSucessoSutil,
  },
  textoItem: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
  },
  textoItemSelecionado: {
    color: cores.accentPrimario,
    fontWeight: '700',
  },
  estadoVazio: {
    paddingVertical: espacamentos.lg,
    alignItems: 'center',
  },
  textoVazio: {
    ...tipografia.corpo,
    color: cores.textoSecundario,
  },
});
