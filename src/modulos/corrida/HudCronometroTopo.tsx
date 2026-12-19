import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { formatarDistancia } from '@/compartilhado/utilitarios/formatadorDistancia';
import { formatarTempoCorrida } from '@/compartilhado/utilitarios/formatadorTempo';

interface PropriedadesHudCronometroTopo {
  tempoDecorridoMs: number;
  distanciaRestanteMetros: number;
  progresso: number;
}

/**
 * Cronômetro superior e barra de progresso da disputa no Modo Foco Total.
 */
export function HudCronometroTopo({
  tempoDecorridoMs,
  distanciaRestanteMetros,
  progresso,
}: PropriedadesHudCronometroTopo): React.JSX.Element {
  const percentual = Math.round(Math.min(1, Math.max(0, progresso)) * 100);

  return (
    <View style={estilos.container}>
      <View style={estilos.linhaTopo}>
        <View>
          <Text style={estilos.rotulo}>CRONÔMETRO</Text>
          <Text style={estilos.tempo}>
            {formatarTempoCorrida(tempoDecorridoMs / 1000)}
          </Text>
        </View>

        <View style={estilos.blocoRestante}>
          <Text style={estilos.rotulo}>RESTANTE</Text>
          <Text style={estilos.distancia}>
            {formatarDistancia(distanciaRestanteMetros)}
          </Text>
        </View>
      </View>

      <View style={estilos.trilhoProgresso}>
        <View style={[estilos.preenchimentoProgresso, { width: `${percentual}%` }]} />
      </View>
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
    gap: espacamentos.xs,
  },
  linhaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rotulo: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.textoSecundario,
  },
  tempo: {
    ...tipografia.valorNumerico,
    color: cores.accentDisputa,
  },
  blocoRestante: {
    alignItems: 'flex-end',
  },
  distancia: {
    ...tipografia.valorNumericoMedio,
    color: cores.textoPrimario,
  },
  trilhoProgresso: {
    height: 4,
    backgroundColor: cores.bordaSutil,
    borderRadius: 2,
    overflow: 'hidden',
  },
  preenchimentoProgresso: {
    height: '100%',
    backgroundColor: cores.accentDisputa,
  },
});
