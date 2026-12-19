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
import { EntradaRanking } from './EntradaRanking';

interface PropriedadesLinhaRanking {
  entrada: EntradaRanking;
}

function formatarPosicao(posicao: number): string {
  return `#${String(posicao).padStart(2, '0')}`;
}

function formatarVeiculo(classe?: string | null, modelo?: string | null): string | null {
  const partes = [classe || null, modelo?.trim() || null].filter(
    (parte): parte is string => Boolean(parte),
  );

  return partes.length > 0 ? partes.join(' • ') : null;
}

/**
 * Linha compacta de uma tentativa verificada na tabela de classificação da rota.
 */
export function LinhaRanking({ entrada }: PropriedadesLinhaRanking): React.JSX.Element {
  const apelido = entrada.apelidoPiloto?.trim() || 'Piloto anônimo';
  const veiculo = formatarVeiculo(entrada.classeCarro, entrada.modeloCarro);
  const tempo =
    entrada.tempoTotalFormatado?.trim() || formatarTempoCorrida(entrada.tempoTotalSegundos);
  const destaqueLider = entrada.ehLider || entrada.posicao === 1;

  return (
    <View style={[estilos.linha, destaqueLider && estilos.linhaLider]}>
      <Text style={[estilos.posicao, destaqueLider && estilos.posicaoLider]}>
        {formatarPosicao(entrada.posicao)}
      </Text>

      <View style={estilos.identidade}>
        <Text style={estilos.apelido} numberOfLines={1}>
          {apelido}
        </Text>
        {veiculo ? (
          <Text style={estilos.veiculo} numberOfLines={1}>
            {veiculo}
          </Text>
        ) : null}
      </View>

      <View style={estilos.telemetria}>
        <Text style={[estilos.tempo, destaqueLider && estilos.tempoLider]}>{tempo}</Text>
        <Text style={estilos.velocidade}>
          {formatarVelocidadeKmh(entrada.velocidadeMediaKmh)}
        </Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.sm,
    gap: espacamentos.sm,
  },
  linhaLider: {
    borderColor: cores.accentDisputa,
  },
  posicao: {
    ...tipografia.valorNumericoMedio,
    fontSize: 15,
    color: cores.textoSecundario,
    minWidth: 38,
  },
  posicaoLider: {
    color: cores.accentDisputa,
  },
  identidade: {
    flex: 1,
    gap: 2,
  },
  apelido: {
    ...tipografia.subtituloHud,
    fontSize: 14,
    textTransform: 'none',
    letterSpacing: 0.3,
    color: cores.textoPrimario,
  },
  veiculo: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.textoSecundario,
  },
  telemetria: {
    alignItems: 'flex-end',
    gap: 2,
  },
  tempo: {
    ...tipografia.valorNumericoMedio,
    fontSize: 15,
    color: cores.accentPrimario,
  },
  tempoLider: {
    color: cores.accentDisputa,
  },
  velocidade: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.textoSecundario,
    fontVariant: ['tabular-nums'],
  },
});
