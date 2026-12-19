import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { converterTrajetoParaMapa, paraCoordenadaMapa } from './conversorCoordenadas';
import { DetalhesRota } from './DetalhesRota';

interface PropriedadesMapaRota {
  rota: DetalhesRota;
}

interface PontoNormalizado {
  xPercent: number;
  yPercent: number;
}

function normalizarPontos(
  pontos: readonly { latitude: number; longitude: number }[],
): PontoNormalizado[] {
  if (pontos.length === 0) {
    return [];
  }

  let latMin = pontos[0]!.latitude;
  let latMax = pontos[0]!.latitude;
  let lngMin = pontos[0]!.longitude;
  let lngMax = pontos[0]!.longitude;

  for (const ponto of pontos) {
    if (ponto.latitude < latMin) latMin = ponto.latitude;
    if (ponto.latitude > latMax) latMax = ponto.latitude;
    if (ponto.longitude < lngMin) lngMin = ponto.longitude;
    if (ponto.longitude > lngMax) lngMax = ponto.longitude;
  }

  const amplitudeLat = Math.max(latMax - latMin, 0.0001);
  const amplitudeLng = Math.max(lngMax - lngMin, 0.0001);

  return pontos.map((ponto) => ({
    xPercent: 14 + ((ponto.longitude - lngMin) / amplitudeLng) * 72,
    yPercent: 16 + (1 - (ponto.latitude - latMin) / amplitudeLat) * 56,
  }));
}

/**
 * Preview tático para Expo Web exibindo o traçado normalizado e raios das cercas.
 */
export function MapaRota({ rota }: PropriedadesMapaRota): React.JSX.Element {
  const { pontosNormalizados, inicio, fim } = useMemo(() => {
    const largada = paraCoordenadaMapa(rota.pontoLargada);
    const chegada = paraCoordenadaMapa(rota.pontoChegada);
    const trajeto = converterTrajetoParaMapa(rota.trajeto);
    const lista = trajeto.length >= 2 ? trajeto : [largada, chegada];
    const normalizados = normalizarPontos(lista);

    return {
      pontosNormalizados: normalizados,
      inicio: normalizados[0] ?? { xPercent: 20, yPercent: 70 },
      fim: normalizados[normalizados.length - 1] ?? { xPercent: 80, yPercent: 25 },
    };
  }, [rota]);

  return (
    <View style={estilos.container}>
      <View style={estilos.gradeFundo}>
        <Text style={estilos.rotuloModo}>PREVIEW TÁTICO WEB // TRAÇADO DA ROTA</Text>

        <View style={estilos.areaTracado}>
          {pontosNormalizados.map((ponto, indice) => (
            <View
              key={`${indice}-${ponto.xPercent.toFixed(2)}`}
              style={[
                estilos.pontoTrajeto,
                {
                  left: `${ponto.xPercent}%`,
                  top: `${ponto.yPercent}%`,
                },
              ]}
            />
          ))}

          <View
            style={[
              estilos.cercaLargada,
              { left: `${inicio.xPercent}%`, top: `${inicio.yPercent}%` },
            ]}
          />
          <View
            style={[
              estilos.marcadorLargada,
              { left: `${inicio.xPercent}%`, top: `${inicio.yPercent}%` },
            ]}
          />

          <View
            style={[
              estilos.cercaChegada,
              { left: `${fim.xPercent}%`, top: `${fim.yPercent}%` },
            ]}
          />
          <View
            style={[
              estilos.marcadorChegada,
              { left: `${fim.xPercent}%`, top: `${fim.yPercent}%` },
            ]}
          />
        </View>

        <View style={estilos.legenda}>
          <View style={estilos.itemLegenda}>
            <View style={[estilos.pontoLegenda, { backgroundColor: cores.accentPrimario }]} />
            <Text style={estilos.textoLegenda}>
              LARGADA ({rota.raioLargadaMetros} m)
            </Text>
          </View>

          <View style={estilos.itemLegenda}>
            <View style={[estilos.pontoLegenda, { backgroundColor: cores.accentDisputa }]} />
            <Text style={estilos.textoLegenda}>
              CHEGADA ({rota.raioChegadaMetros} m)
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: cores.fundoBase,
    paddingTop: 76,
    paddingHorizontal: espacamentos.md,
    paddingBottom: 230,
  },
  gradeFundo: {
    flex: 1,
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    justifyContent: 'space-between',
  },
  rotuloModo: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  areaTracado: {
    flex: 1,
    position: 'relative',
  },
  pontoTrajeto: {
    position: 'absolute',
    width: 6,
    height: 6,
    marginLeft: -3,
    marginTop: -3,
    borderRadius: 3,
    backgroundColor: cores.accentPrimario,
  },
  cercaLargada: {
    position: 'absolute',
    width: 34,
    height: 34,
    marginLeft: -17,
    marginTop: -17,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: cores.accentPrimario,
    backgroundColor: cores.cercaLargadaPreenchimento,
  },
  marcadorLargada: {
    position: 'absolute',
    width: 12,
    height: 12,
    marginLeft: -6,
    marginTop: -6,
    borderRadius: 6,
    backgroundColor: cores.accentPrimario,
  },
  cercaChegada: {
    position: 'absolute',
    width: 34,
    height: 34,
    marginLeft: -17,
    marginTop: -17,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: cores.accentDisputa,
    backgroundColor: cores.cercaChegadaPreenchimento,
  },
  marcadorChegada: {
    position: 'absolute',
    width: 12,
    height: 12,
    marginLeft: -6,
    marginTop: -6,
    borderRadius: 6,
    backgroundColor: cores.accentDisputa,
  },
  legenda: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
  },
  itemLegenda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacamentos.xs,
  },
  pontoLegenda: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  textoLegenda: {
    ...tipografia.rotuloPequeno,
    color: cores.textoPrimario,
    fontVariant: ['tabular-nums'],
  },
});
