import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';

interface PropriedadesHudVelocimetro {
  velocidadeKmh: number;
}

/**
 * Velocímetro digital compacto exibido no canto inferior esquerdo durante a disputa.
 */
export function HudVelocimetro({
  velocidadeKmh,
}: PropriedadesHudVelocimetro): React.JSX.Element {
  const velocidadeInteira = Math.max(0, Math.round(velocidadeKmh));

  return (
    <View style={estilos.container}>
      <Text style={estilos.valor}>{velocidadeInteira}</Text>
      <Text style={estilos.unidade}>KM/H</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.sm,
    minWidth: 96,
    alignItems: 'center',
  },
  valor: {
    ...tipografia.valorNumerico,
    fontSize: 32,
    color: cores.textoPrimario,
  },
  unidade: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.accentPrimario,
  },
});
