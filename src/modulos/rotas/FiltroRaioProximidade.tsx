import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';

interface OpcaoRaio {
  rotulo: string;
  valor: number | null;
}

interface PropriedadesFiltroRaioProximidade {
  raioKmSelecionado: number | null;
  carregandoLocalizacao?: boolean;
  aoSelecionarRaioKm: (raioKm: number | null) => void;
}

const OPCOES_RAIO: readonly OpcaoRaio[] = [
  { rotulo: 'TODAS', valor: null },
  { rotulo: '5 KM', valor: 5 },
  { rotulo: '10 KM', valor: 10 },
  { rotulo: '25 KM', valor: 25 },
  { rotulo: '50 KM', valor: 50 },
];

/**
 * Barra horizontal de chips para filtrar rotas por raio de proximidade em km.
 */
export function FiltroRaioProximidade({
  raioKmSelecionado,
  carregandoLocalizacao = false,
  aoSelecionarRaioKm,
}: PropriedadesFiltroRaioProximidade): React.JSX.Element {
  return (
    <View style={estilos.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={estilos.lista}
      >
        {OPCOES_RAIO.map((opcao) => {
          const ativo = raioKmSelecionado === opcao.valor;

          return (
            <Pressable
              key={opcao.rotulo}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
              accessibilityLabel={`Filtrar rotas: ${opcao.rotulo}`}
              disabled={carregandoLocalizacao}
              onPress={() => aoSelecionarRaioKm(opcao.valor)}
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

        {carregandoLocalizacao ? (
          <View style={estilos.indicadorGps}>
            <ActivityIndicator color={cores.accentPrimario} size="small" />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    borderBottomWidth: bordas.larguraFina,
    borderBottomColor: cores.bordaSutil,
  },
  lista: {
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.sm,
    gap: espacamentos.xs,
    alignItems: 'center',
  },
  chip: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.xs,
  },
  chipAtivo: {
    borderColor: cores.accentPrimario,
    backgroundColor: cores.superficieSucessoSutil,
  },
  chipPressionado: {
    opacity: 0.85,
  },
  textoChip: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  textoChipAtivo: {
    color: cores.accentPrimario,
  },
  indicadorGps: {
    paddingHorizontal: espacamentos.xs,
  },
});
