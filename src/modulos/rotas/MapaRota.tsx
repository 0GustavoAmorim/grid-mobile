import React, { useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { cores } from '@/compartilhado/tema/cores';
import {
  calcularRegiaoInicial,
  converterTrajetoParaMapa,
  paraCoordenadaMapa,
} from './conversorCoordenadas';
import { DetalhesRota } from './DetalhesRota';
import { estiloMapaEscuro } from './estiloMapaEscuro';

interface PropriedadesMapaRota {
  rota: DetalhesRota;
}

const MARGEM_ENQUADRAMENTO = {
  top: 90,
  right: 40,
  bottom: 240,
  left: 40,
};

/**
 * Mapa nativo da rota exibindo trajeto, cercas de largada/chegada e marcadores.
 */
export function MapaRota({ rota }: PropriedadesMapaRota): React.JSX.Element {
  const mapaRef = useRef<MapView | null>(null);

  const largada = useMemo(() => paraCoordenadaMapa(rota.pontoLargada), [rota.pontoLargada]);
  const chegada = useMemo(() => paraCoordenadaMapa(rota.pontoChegada), [rota.pontoChegada]);

  const pontosTrajeto = useMemo(() => {
    const convertidos = converterTrajetoParaMapa(rota.trajeto);
    return convertidos.length >= 2 ? convertidos : [largada, chegada];
  }, [rota.trajeto, largada, chegada]);

  const regiaoInicial = useMemo(
    () => calcularRegiaoInicial([...pontosTrajeto, largada, chegada]),
    [pontosTrajeto, largada, chegada],
  );

  function ajustarEnquadramento(): void {
    mapaRef.current?.fitToCoordinates([...pontosTrajeto, largada, chegada], {
      edgePadding: MARGEM_ENQUADRAMENTO,
      animated: false,
    });
  }

  return (
    <MapView
      ref={mapaRef}
      style={StyleSheet.absoluteFill}
      initialRegion={regiaoInicial}
      customMapStyle={estiloMapaEscuro}
      userInterfaceStyle="dark"
      showsCompass={false}
      showsPointsOfInterests={false}
      showsTraffic={false}
      toolbarEnabled={false}
      onMapReady={ajustarEnquadramento}
    >
      <Polyline
        coordinates={pontosTrajeto}
        strokeColor={cores.accentPrimario}
        strokeWidth={4}
      />

      <Circle
        center={largada}
        radius={rota.raioLargadaMetros}
        strokeColor={cores.accentPrimario}
        fillColor={cores.cercaLargadaPreenchimento}
        strokeWidth={2}
      />

      <Circle
        center={chegada}
        radius={rota.raioChegadaMetros}
        strokeColor={cores.accentDisputa}
        fillColor={cores.cercaChegadaPreenchimento}
        strokeWidth={2}
      />

      <Marker
        coordinate={largada}
        pinColor={cores.accentPrimario}
        title="Largada"
        description={rota.nomeLocalLargada ?? undefined}
      />

      <Marker
        coordinate={chegada}
        pinColor={cores.accentDisputa}
        title="Chegada"
        description={rota.nomeLocalChegada ?? undefined}
      />
    </MapView>
  );
}
