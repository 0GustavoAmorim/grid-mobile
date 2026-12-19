import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import {
  formatarTempoCorrida,
  formatarVelocidadeKmh,
} from '@/compartilhado/utilitarios/formatadorTempo';
import { LiderRota } from './LiderRota';

interface PropriedadesCartaoLiderRota {
  liderRota: LiderRota | null;
}

function formatarCarro(classe?: string | null, modelo?: string | null): string | null {
  const partes = [
    classe ? `CLASSE ${classe}` : null,
    modelo?.trim() || null,
  ].filter((parte): parte is string => Boolean(parte));

  return partes.length > 0 ? partes.join(' • ') : null;
}

/**
 * Cartão de destaque do líder atual (KOM) da rota.
 */
export function CartaoLiderRota({
  liderRota,
}: PropriedadesCartaoLiderRota): React.JSX.Element {
  const lider = liderRota?.possuiLider ? liderRota.lider : null;

  if (!lider) {
    return (
      <View style={estilos.cartaoVazio}>
        <Text style={estilos.rotuloDisputa}>LÍDER DA ROTA</Text>
        <Text style={estilos.textoVazio}>Nenhum tempo verificado nesta classe</Text>
      </View>
    );
  }

  const apelido = lider.apelidoPiloto?.trim() || 'Piloto anônimo';
  const carro = formatarCarro(lider.classeCarro, lider.modeloCarro);
  const tempoPrincipal =
    lider.tempoTotalFormatado?.trim() || formatarTempoCorrida(lider.tempoTotalSegundos);

  return (
    <View style={estilos.cartao}>
      <View style={estilos.topo}>
        <Text style={estilos.rotuloDisputa}>LÍDER DA ROTA // #01</Text>
        {carro ? (
          <Text style={estilos.carro} numberOfLines={1}>
            {carro}
          </Text>
        ) : null}
      </View>

      <Text style={estilos.apelido} numberOfLines={1}>
        {apelido}
      </Text>

      <View style={estilos.gradeMetricas}>
        <View style={estilos.metricaPrincipal}>
          <Text style={estilos.rotuloMetrica}>TEMPO RECORDE</Text>
          <Text style={estilos.tempoPrincipal}>{tempoPrincipal}</Text>
        </View>

        <View style={estilos.metricasVelocidade}>
          <View style={estilos.metricaCompacta}>
            <Text style={estilos.rotuloMetrica}>VEL. MÉDIA</Text>
            <Text style={estilos.valorVelocidade}>
              {formatarVelocidadeKmh(lider.velocidadeMediaKmh)}
            </Text>
          </View>

          <View style={estilos.metricaCompacta}>
            <Text style={estilos.rotuloMetrica}>VEL. MÁX</Text>
            <Text style={estilos.valorVelocidade}>
              {formatarVelocidadeKmh(lider.velocidadeMaximaKmh)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentDisputa,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.sm,
    marginBottom: espacamentos.md,
  },
  cartaoVazio: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.xs,
    marginBottom: espacamentos.md,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
  },
  rotuloDisputa: {
    ...tipografia.rotuloPequeno,
    color: cores.accentDisputa,
  },
  carro: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.textoSecundario,
    flex: 1,
    textAlign: 'right',
  },
  apelido: {
    ...tipografia.tituloHud,
    fontSize: 20,
    color: cores.textoPrimario,
  },
  gradeMetricas: {
    gap: espacamentos.sm,
  },
  metricaPrincipal: {
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: 2,
  },
  metricasVelocidade: {
    flexDirection: 'row',
    gap: espacamentos.sm,
  },
  metricaCompacta: {
    flex: 1,
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: 2,
  },
  rotuloMetrica: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.textoSecundario,
  },
  tempoPrincipal: {
    ...tipografia.valorNumerico,
    color: cores.accentDisputa,
  },
  valorVelocidade: {
    ...tipografia.corpo,
    fontWeight: '700',
    color: cores.textoPrimario,
    fontVariant: ['tabular-nums'],
  },
  textoVazio: {
    ...tipografia.corpo,
    color: cores.textoSecundario,
  },
});
