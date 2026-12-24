import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CartaoRota } from '../CartaoRota';
import { ResumoRota } from '../ResumoRota';

const rotaOficial: ResumoRota = {
  id: 'rota-1',
  nome: 'Interlagos Street',
  distanciaMetros: 4200,
  pontoLargada: { longitude: -46.69, latitude: -23.7 },
  pontoChegada: { longitude: -46.7, latitude: -23.71 },
  nomeLocalLargada: 'Portão 7',
  nomeLocalChegada: 'Curva S',
  oficial: true,
  cidade: 'São Paulo',
  estado: 'SP',
  criadoEm: '2026-12-18T18:00:00Z',
};

describe('CartaoRota', () => {
  it('deve exibir nome, distância formatada, badge OFICIAL, localidade e trecho', () => {
    const aoSelecionar = jest.fn();
    const { getByText } = render(<CartaoRota rota={rotaOficial} aoSelecionar={aoSelecionar} />);

    expect(getByText('Interlagos Street')).toBeTruthy();
    expect(getByText('4,2 km')).toBeTruthy();
    expect(getByText('OFICIAL')).toBeTruthy();
    expect(getByText('São Paulo • SP')).toBeTruthy();
    expect(getByText('Portão 7 → Curva S')).toBeTruthy();

    fireEvent.press(getByText('Interlagos Street'));
    expect(aoSelecionar).toHaveBeenCalledWith(rotaOficial);
  });

  it('deve ocultar badge OFICIAL e campos opcionais quando ausentes', () => {
    const rotaComunitaria: ResumoRota = {
      ...rotaOficial,
      id: 'rota-2',
      nome: 'Pista Rápida',
      distanciaMetros: 850,
      oficial: false,
      cidade: null,
      estado: null,
      nomeLocalLargada: null,
      nomeLocalChegada: null,
    };

    const { getByText, queryByText } = render(<CartaoRota rota={rotaComunitaria} />);

    expect(getByText('Pista Rápida')).toBeTruthy();
    expect(getByText('850 m')).toBeTruthy();
    expect(queryByText('OFICIAL')).toBeNull();
  });

  it('deve exibir distância até a largada e badge PRIVADA quando aplicável', () => {
    const rotaPrivadaProxima: ResumoRota = {
      ...rotaOficial,
      id: 'rota-3',
      oficial: false,
      publica: false,
      distanciaAteLargadaMetros: 2400,
    };

    const { getByText } = render(<CartaoRota rota={rotaPrivadaProxima} />);

    expect(getByText('PRIVADA')).toBeTruthy();
    expect(getByText('A 2,4 km')).toBeTruthy();
  });
});
