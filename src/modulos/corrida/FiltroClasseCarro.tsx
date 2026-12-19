import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { ClasseCarro } from '@/compartilhado/tipos/ClasseCarro';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';

interface OpcaoFiltro {
  rotulo: string;
  valor: ClasseCarro | null;
}

interface PropriedadesFiltroClasseCarro {
  classeSelecionada: ClasseCarro | null;
  aoSelecionarClasse: (classe: ClasseCarro | null) => void;
}

const OPCOES_FILTRO: readonly OpcaoFiltro[] = [
  { rotulo: 'TODAS', valor: null },
  { rotulo: 'D', valor: 'D' },
  { rotulo: 'C', valor: 'C' },
  { rotulo: 'B', valor: 'B' },
  { rotulo: 'A', valor: 'A' },
  { rotulo: 'S', valor: 'S' },
];

/**
 * Barra horizontal minimalista para filtragem do ranking por classe de veículo.
 */
export function FiltroClasseCarro({
  classeSelecionada,
  aoSelecionarClasse,
}: PropriedadesFiltroClasseCarro): React.JSX.Element {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={estilos.lista}
    >
      {OPCOES_FILTRO.map((opcao) => {
        const ativo = classeSelecionada === opcao.valor;

        return (
          <Pressable
            key={opcao.rotulo}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
            accessibilityLabel={`Filtrar classe ${opcao.rotulo}`}
            onPress={() => aoSelecionarClasse(opcao.valor)}
            style={({ pressed }) => [
              estilos.chip,
              ativo && estilos.chipAtivo,
              pressed && estilos.chipPressionado,
            ]}
          >
            <Text style={[estilos.textoChip, ativo && estilos.textoChipAtivo]}>
              {opcao.rotulo}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  lista: {
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.sm,
    gap: espacamentos.xs,
  },
  chip: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.xs,
    minWidth: 46,
    alignItems: 'center',
  },
  chipAtivo: {
    backgroundColor: cores.cercaChegadaPreenchimento,
    borderColor: cores.accentDisputa,
  },
  chipPressionado: {
    opacity: 0.85,
  },
  textoChip: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  textoChipAtivo: {
    color: cores.accentDisputa,
  },
});
