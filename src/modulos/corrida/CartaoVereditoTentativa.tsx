import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { formatarVelocidadeKmh } from '@/compartilhado/utilitarios/formatadorTempo';
import { TentativaCorrida } from './TentativaCorrida';

interface PropriedadesCartaoVereditoTentativa {
  tentativa: TentativaCorrida;
  aoVerRanking: () => void;
  aoTentarNovamente: () => void;
  aoVoltar: () => void;
}

/**
 * Cartão de veredito anti-trapaça exibindo status e telemetria final da tentativa.
 */
export function CartaoVereditoTentativa({
  tentativa,
  aoVerRanking,
  aoTentarNovamente,
  aoVoltar,
}: PropriedadesCartaoVereditoTentativa): React.JSX.Element {
  const verificada = tentativa.status === 'Verificada';
  const rejeitada = tentativa.status === 'Rejeitada';

  const corDestaque = verificada
    ? cores.accentPrimario
    : rejeitada
      ? cores.accentPerigo
      : cores.accentAlerta;

  const tituloStatus = verificada
    ? 'TENTATIVA VERIFICADA'
    : rejeitada
      ? 'TENTATIVA REJEITADA'
      : 'EM ANÁLISE';

  return (
    <View style={[estilos.cartao, { borderColor: corDestaque }]}>
      <View style={estilos.topo}>
        <Text style={[estilos.rotuloStatus, { color: corDestaque }]}>{tituloStatus}</Text>
        {tentativa.classeCarro ? (
          <Text style={estilos.classe}>CLASSE {tentativa.classeCarro}</Text>
        ) : null}
      </View>

      {rejeitada && tentativa.motivoRejeicao ? (
        <View style={estilos.caixaMotivo}>
          <Text style={estilos.rotuloMotivo}>MOTIVO DA REJEIÇÃO</Text>
          <Text style={estilos.textoMotivo}>{tentativa.motivoRejeicao}</Text>
        </View>
      ) : null}

      <View style={estilos.blocoTempo}>
        <Text style={estilos.rotulo}>TEMPO OFICIAL</Text>
        <Text style={[estilos.tempoTotal, { color: corDestaque }]}>
          {tentativa.tempoTotal}
        </Text>
      </View>

      <View style={estilos.gradeMetricas}>
        <View style={estilos.metrica}>
          <Text style={estilos.rotulo}>VEL. MÉDIA</Text>
          <Text style={estilos.valorMetrica}>
            {formatarVelocidadeKmh(tentativa.velocidadeMediaKmh)}
          </Text>
        </View>

        <View style={estilos.metrica}>
          <Text style={estilos.rotulo}>VEL. MÁXIMA</Text>
          <Text style={estilos.valorMetrica}>
            {formatarVelocidadeKmh(tentativa.velocidadeMaximaKmh)}
          </Text>
        </View>
      </View>

      {tentativa.zeroACemSegundos !== null ? (
        <View style={estilos.metricaLinha}>
          <Text style={estilos.rotulo}>0–100 KM/H</Text>
          <Text style={estilos.valorMetrica}>
            {tentativa.zeroACemSegundos.toFixed(2).replace('.', ',')} s
          </Text>
        </View>
      ) : null}

      <View style={estilos.acoes}>
        <BotaoTatico titulo="VER RANKING" aoPressionar={aoVerRanking} />
        <View style={estilos.acoesSecundarias}>
          <View style={estilos.metade}>
            <BotaoTatico
              titulo="NOVA TENTATIVA"
              variante="secundario"
              aoPressionar={aoTentarNovamente}
            />
          </View>
          <View style={estilos.metade}>
            <BotaoTatico titulo="VOLTAR" variante="secundario" aoPressionar={aoVoltar} />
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
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.md,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rotuloStatus: {
    ...tipografia.tituloHud,
    fontSize: 18,
  },
  classe: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  caixaMotivo: {
    backgroundColor: cores.superficieErroSutil,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPerigo,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: 2,
  },
  rotuloMotivo: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.accentPerigo,
  },
  textoMotivo: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
  },
  blocoTempo: {
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: 2,
  },
  rotulo: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.textoSecundario,
  },
  tempoTotal: {
    ...tipografia.valorNumerico,
  },
  gradeMetricas: {
    flexDirection: 'row',
    gap: espacamentos.sm,
  },
  metrica: {
    flex: 1,
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: 2,
  },
  metricaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
  },
  valorMetrica: {
    ...tipografia.corpo,
    fontWeight: '700',
    color: cores.textoPrimario,
    fontVariant: ['tabular-nums'],
  },
  acoes: {
    gap: espacamentos.sm,
  },
  acoesSecundarias: {
    flexDirection: 'row',
    gap: espacamentos.sm,
  },
  metade: {
    flex: 1,
  },
});
