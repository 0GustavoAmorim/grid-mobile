import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { formatarDistancia } from '@/compartilhado/utilitarios/formatadorDistancia';
import { DetalhesRota } from './DetalhesRota';

interface PropriedadesPainelResumoRota {
  rota: DetalhesRota;
  aoAbrirRanking: () => void;
}

/**
 * Painel inferior compacto do HUD exibindo resumo da rota e ações principais.
 */
export function PainelResumoRota({
  rota,
  aoAbrirRanking,
}: PropriedadesPainelResumoRota): React.JSX.Element {
  const [avisoFuncionalidade, setAvisoFuncionalidade] = useState<string | null>(null);

  return (
    <View style={estilos.painel}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.nomeRota} numberOfLines={1}>
          {rota.nome}
        </Text>

        {rota.oficial ? (
          <View style={estilos.badgeOficial}>
            <Text style={estilos.textoBadge}>OFICIAL</Text>
          </View>
        ) : null}
      </View>

      <View style={estilos.linhaMetricas}>
        <View style={estilos.metrica}>
          <Text style={estilos.rotulo}>DISTÂNCIA</Text>
          <Text style={estilos.valorPrincipal}>{formatarDistancia(rota.distanciaMetros)}</Text>
        </View>

        <View style={estilos.metrica}>
          <Text style={estilos.rotulo}>CERCAS (LARGADA / CHEGADA)</Text>
          <Text style={estilos.valorSecundario}>
            {rota.raioLargadaMetros} m / {rota.raioChegadaMetros} m
          </Text>
        </View>
      </View>

      {avisoFuncionalidade ? (
        <Text style={estilos.aviso}>{avisoFuncionalidade}</Text>
      ) : null}

      <View style={estilos.acoes}>
        <View style={estilos.botaoMetade}>
          <BotaoTatico
            titulo="RANKING"
            variante="secundario"
            aoPressionar={aoAbrirRanking}
          />
        </View>

        <View style={estilos.botaoMetade}>
          <BotaoTatico
            titulo="INICIAR DISPUTA"
            variante="disputa"
            aoPressionar={() => setAvisoFuncionalidade('Disponível na Fatia M5')}
          />
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  painel: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.sm,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
  },
  nomeRota: {
    ...tipografia.tituloHud,
    fontSize: 17,
    color: cores.textoPrimario,
    flex: 1,
  },
  badgeOficial: {
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPrimario,
    backgroundColor: cores.superficieSucessoSutil,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.xs,
    paddingVertical: 2,
  },
  textoBadge: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.accentPrimario,
  },
  linhaMetricas: {
    flexDirection: 'row',
    gap: espacamentos.md,
  },
  metrica: {
    flex: 1,
    gap: 2,
  },
  rotulo: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.textoSecundario,
  },
  valorPrincipal: {
    ...tipografia.valorNumericoMedio,
    color: cores.accentPrimario,
  },
  valorSecundario: {
    ...tipografia.corpo,
    fontWeight: '700',
    color: cores.textoPrimario,
    fontVariant: ['tabular-nums'],
  },
  aviso: {
    ...tipografia.rotuloPequeno,
    color: cores.accentAlerta,
  },
  acoes: {
    flexDirection: 'row',
    gap: espacamentos.sm,
  },
  botaoMetade: {
    flex: 1,
  },
});
