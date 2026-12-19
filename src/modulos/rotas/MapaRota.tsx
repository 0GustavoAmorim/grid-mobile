import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { cores } from '@/compartilhado/tema/cores';
import { CoordenadaMapa } from './CoordenadaMapa';
import {
  calcularRegiaoInicial,
  converterTrajetoParaMapa,
  paraCoordenadaMapa,
} from './conversorCoordenadas';
import { DetalhesRota } from './DetalhesRota';
import { estiloMapaEscuro } from './estiloMapaEscuro';
import { PosicaoPilotoMapa } from './PosicaoPilotoMapa';

interface PropriedadesMapaRota {
  rota: DetalhesRota;
  mostrarLocalizacaoUsuario?: boolean;
  posicaoPiloto?: PosicaoPilotoMapa | null;
  rastroPercorrido?: readonly CoordenadaMapa[];
  seguirPiloto?: boolean;
}

const MARGEM_ENQUADRAMENTO = {
  top: 90,
  right: 40,
  bottom: 240,
  left: 40,
};

/**
 * Mapa nativo da rota exibindo trajeto, cercas, rastro percorrido e marcador do piloto.
 */
export function MapaRota({
  rota,
  mostrarLocalizacaoUsuario = false,
  posicaoPiloto = null,
  rastroPercorrido = [],
  seguirPiloto = false,
}: PropriedadesMapaRota): React.JSX.Element {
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

  useEffect(() => {
    if (!seguirPiloto || !posicaoPiloto) {
      return;
    }

    mapaRef.current?.animateCamera?.(
      {
        center: {
          latitude: posicaoPiloto.latitude,
          longitude: posicaoPiloto.longitude,
        },
        heading: posicaoPiloto.direcaoGraus ?? 0,
      },
      { duration: 400 },
    );
  }, [seguirPiloto, posicaoPiloto]);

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
      showsUserLocation={mostrarLocalizacaoUsuario}
      showsMyLocationButton={false}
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

      {rastroPercorrido.length >= 2 ? (
        <Polyline
          coordinates={[...rastroPercorrido]}
          strokeColor={cores.accentDisputa}
          strokeWidth={5}
          zIndex={5}
        />
      ) : null}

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

      {posicaoPiloto ? (
        <Marker
          coordinate={{
            latitude: posicaoPiloto.latitude,
            longitude: posicaoPiloto.longitude,
          }}
          anchor={{ x: 0.5, y: 0.5 }}
          flat
          rotation={posicaoPiloto.direcaoGraus ?? 0}
          zIndex={10}
          title="Você"
        >
          <View style={estilos.anelPiloto}>
            <View style={estilos.setaDirecao} />
            <View style={estilos.nucleoPiloto} />
          </View>
        </Marker>
      ) : null}
    </MapView>
  );
}

const estilos = StyleSheet.create({
  anelPiloto: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: cores.cercaLargadaPreenchimento,
    borderWidth: 2,
    borderColor: cores.accentPrimario,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setaDirecao: {
    position: 'absolute',
    top: -4,
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: cores.accentPrimario,
  },
  nucleoPiloto: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: cores.textoPrimario,
    borderWidth: 2,
    borderColor: cores.accentPrimario,
  },
});
