import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { DetalhesRota } from '../DetalhesRota';
import { PainelResumoRota } from '../PainelResumoRota';

const detalhesExemplo: DetalhesRota = {
  id: 'rota-1',
  nome: 'Interlagos Street',
  descricao: null,
  distanciaMetros: 4200,
  pontoLargada: { longitude: -46.69, latitude: -23.7 },
  pontoChegada: { longitude: -46.7, latitude: -23.71 },
  nomeLocalLargada: 'Portão 7',
  nomeLocalChegada: 'Curva S',
  trajeto: [],
  raioLargadaMetros: 30,
  raioChegadaMetros: 40,
  toleranciaDesvioMetros: 25,
  oficial: true,
  cidade: 'São Paulo',
  estado: 'SP',
  criadoEm: '2026-12-18T18:00:00Z',
};

describe('PainelResumoRota', () => {
  it('deve exibir resumo da rota e acionar aoAbrirRanking e aoIniciarDisputa', () => {
    const aoAbrirRanking = jest.fn();
    const aoIniciarDisputa = jest.fn();
    const { getByText } = render(
      <PainelResumoRota
        rota={detalhesExemplo}
        aoAbrirRanking={aoAbrirRanking}
        aoIniciarDisputa={aoIniciarDisputa}
      />,
    );

    expect(getByText('Interlagos Street')).toBeTruthy();
    expect(getByText('OFICIAL')).toBeTruthy();
    expect(getByText('4,2 km')).toBeTruthy();
    expect(getByText('30 m / 40 m')).toBeTruthy();

    fireEvent.press(getByText('RANKING'));
    expect(aoAbrirRanking).toHaveBeenCalledTimes(1);

    fireEvent.press(getByText('INICIAR DISPUTA'));
    expect(aoIniciarDisputa).toHaveBeenCalledTimes(1);
  });

  it('deve ocultar badge OFICIAL quando rota não for oficial', () => {
    const { queryByText } = render(
      <PainelResumoRota
        rota={{ ...detalhesExemplo, oficial: false }}
        aoAbrirRanking={jest.fn()}
        aoIniciarDisputa={jest.fn()}
      />,
    );

    expect(queryByText('OFICIAL')).toBeNull();
  });
});
