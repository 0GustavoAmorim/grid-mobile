import React from 'react';
import { render } from '@testing-library/react-native';
import { DetalhesRota } from '../DetalhesRota';
import { MapaRota } from '../MapaRota';

jest.mock('react-native-maps', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  const MapView = ReactLib.forwardRef(
    ({ children, ...props }: { children?: React.ReactNode }, _ref: unknown) =>
      ReactLib.createElement(View, { testID: 'mapa-nativo', ...props }, children),
  );
  const Polyline = (props: Record<string, unknown>) =>
    ReactLib.createElement(View, { testID: 'mapa-polyline', ...props });
  const Circle = (props: Record<string, unknown>) =>
    ReactLib.createElement(View, { testID: 'mapa-circle', ...props });
  const Marker = ({ children, ...props }: { children?: React.ReactNode }) =>
    ReactLib.createElement(View, { testID: 'mapa-marker', ...props }, children);

  return {
    __esModule: true,
    default: MapView,
    Polyline,
    Circle,
    Marker,
  };
});

const rotaExemplo: DetalhesRota = {
  id: 'rota-1',
  nome: 'Interlagos Street',
  descricao: null,
  distanciaMetros: 4200,
  pontoLargada: { longitude: -46.69, latitude: -23.7 },
  pontoChegada: { longitude: -46.7, latitude: -23.71 },
  nomeLocalLargada: 'Portão 7',
  nomeLocalChegada: 'Curva S',
  trajeto: [
    { longitude: -46.69, latitude: -23.7 },
    { longitude: -46.7, latitude: -23.71 },
  ],
  raioLargadaMetros: 30,
  raioChegadaMetros: 40,
  toleranciaDesvioMetros: 25,
  oficial: true,
  cidade: 'São Paulo',
  estado: 'SP',
  criadoEm: '2026-12-18T18:00:00Z',
};

describe('MapaRota', () => {
  it('deve renderizar marcador tático do piloto e rastro percorrido quando informados', () => {
    const { getAllByTestId, getByTestId } = render(
      <MapaRota
        rota={rotaExemplo}
        mostrarLocalizacaoUsuario={false}
        posicaoPiloto={{ latitude: -23.705, longitude: -46.695, direcaoGraus: 135 }}
        rastroPercorrido={[
          { latitude: -23.7, longitude: -46.69 },
          { latitude: -23.705, longitude: -46.695 },
        ]}
      />,
    );

    const mapa = getByTestId('mapa-nativo');
    expect(mapa.props.showsUserLocation).toBe(false);
    expect(getAllByTestId('mapa-polyline')).toHaveLength(2);

    const marcadores = getAllByTestId('mapa-marker');
    expect(marcadores).toHaveLength(3);
    expect(marcadores[2]?.props.title).toBe('Você');
    expect(marcadores[2]?.props.rotation).toBe(135);
  });

  it('deve ativar showsUserLocation quando mostrarLocalizacaoUsuario for true', () => {
    const { getAllByTestId, getByTestId } = render(
      <MapaRota rota={rotaExemplo} mostrarLocalizacaoUsuario />,
    );

    expect(getByTestId('mapa-nativo').props.showsUserLocation).toBe(true);
    expect(getAllByTestId('mapa-polyline')).toHaveLength(1);
    expect(getAllByTestId('mapa-marker')).toHaveLength(2);
  });
});
