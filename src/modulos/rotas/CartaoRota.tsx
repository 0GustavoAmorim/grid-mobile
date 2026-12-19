import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { formatarDistancia } from '@/compartilhado/utilitarios/formatadorDistancia';
import { ResumoRota } from './ResumoRota';

interface PropriedadesCartaoRota {
  rota: ResumoRota;
  aoSelecionar?: (rota: ResumoRota) => void;
}

function formatarLocalidade(cidade: string | null, estado: string | null): string | null {
  const partes = [cidade?.trim(), estado?.trim()].filter(
    (parte): parte is string => Boolean(parte && parte.length > 0),
  );

  return partes.length > 0 ? partes.join(' • ') : null;
}

function formatarTrecho(largada: string | null, chegada: string | null): string | null {
  const inicio = largada?.trim();
  const fim = chegada?.trim();

  if (inicio && fim) {
    return `${inicio} → ${fim}`;
  }

  return inicio || fim || null;
}

/**
 * Cartão tático de rota competitiva no padrão HUD Clean Street Racing.
 */
export function CartaoRota({ rota, aoSelecionar }: PropriedadesCartaoRota): React.JSX.Element {
  const localidade = formatarLocalidade(rota.cidade, rota.estado);
  const trecho = formatarTrecho(rota.nomeLocalLargada, rota.nomeLocalChegada);
  const distanciaFormatada = formatarDistancia(rota.distanciaMetros);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Rota ${rota.nome}, distância ${distanciaFormatada}`}
      onPress={() => aoSelecionar?.(rota)}
      style={({ pressed }) => [estilos.cartao, pressed && estilos.cartaoPressionado]}
    >
      <View style={estilos.linhaTopo}>
        <Text style={estilos.nomeRota} numberOfLines={1}>
          {rota.nome}
        </Text>

        {rota.oficial ? (
          <View style={estilos.badgeOficial}>
            <Text style={estilos.textoBadgeOficial}>OFICIAL</Text>
          </View>
        ) : null}
      </View>

      <View style={estilos.linhaMetricas}>
        <Text style={estilos.distancia}>{distanciaFormatada}</Text>
        {localidade ? (
          <Text style={estilos.localidade} numberOfLines={1}>
            {localidade}
          </Text>
        ) : null}
      </View>

      {trecho ? (
        <Text style={estilos.trecho} numberOfLines={1}>
          {trecho}
        </Text>
      ) : null}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.xs,
  },
  cartaoPressionado: {
    borderColor: cores.accentPrimario,
    opacity: 0.9,
  },
  linhaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
  },
  nomeRota: {
    ...tipografia.subtituloHud,
    fontSize: 15,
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
  textoBadgeOficial: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.accentPrimario,
  },
  linhaMetricas: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
  },
  distancia: {
    ...tipografia.valorNumericoMedio,
    color: cores.accentPrimario,
  },
  localidade: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
    flex: 1,
    textAlign: 'right',
  },
  trecho: {
    ...tipografia.corpo,
    fontSize: 13,
    color: cores.textoSecundario,
  },
});
