import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ClasseCarro } from '@/compartilhado/tipos/ClasseCarro';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';

interface PropriedadesBadgeClasseCarro {
  classe: ClasseCarro;
}

/**
 * Badge tático compacto indicando a classe de desempenho do veículo (D..S).
 */
export function BadgeClasseCarro({
  classe,
}: PropriedadesBadgeClasseCarro): React.JSX.Element {
  const classeAlta = classe === 'S' || classe === 'A';

  return (
    <View
      style={[
        estilos.badge,
        classeAlta ? estilos.badgeDisputa : estilos.badgePrimario,
      ]}
    >
      <Text
        style={[
          estilos.texto,
          { color: classeAlta ? cores.accentDisputa : cores.accentPrimario },
        ]}
      >
        CLASSE {classe}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  badge: {
    borderWidth: bordas.larguraFina,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.xs,
    paddingVertical: 2,
  },
  badgeDisputa: {
    borderColor: cores.accentDisputa,
    backgroundColor: cores.cercaChegadaPreenchimento,
  },
  badgePrimario: {
    borderColor: cores.accentPrimario,
    backgroundColor: cores.superficieSucessoSutil,
  },
  texto: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
  },
});
