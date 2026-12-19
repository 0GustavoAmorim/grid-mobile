import React from 'react';
import { render } from '@testing-library/react-native';
import { CartaoLiderRota } from '../CartaoLiderRota';
import { LiderRota } from '../LiderRota';

describe('CartaoLiderRota', () => {
  it('deve exibir líder da rota com apelido, carro, tempo e velocidades', () => {
    const liderRota: LiderRota = {
      rotaId: 'rota-1',
      nomeRota: 'Interlagos Street',
      possuiLider: true,
      lider: {
        posicao: 1,
        ehLider: true,
        tentativaId: 't1',
        pilotoId: 'p1',
        apelidoPiloto: 'SennaNight',
        tempoTotalSegundos: 102.35,
        tempoTotalFormatado: '01:42.350',
        velocidadeMediaKmh: 118.4,
        velocidadeMaximaKmh: 184.2,
        zeroACemSegundos: 4.5,
        registradaEm: '2026-12-19T00:00:00Z',
        classeCarro: 'B',
        modeloCarro: 'Skyline R34',
      },
    };

    const { getByText } = render(<CartaoLiderRota liderRota={liderRota} />);

    expect(getByText('LÍDER DA ROTA // #01')).toBeTruthy();
    expect(getByText('CLASSE B • Skyline R34')).toBeTruthy();
    expect(getByText('SennaNight')).toBeTruthy();
    expect(getByText('01:42.350')).toBeTruthy();
    expect(getByText('118,4 km/h')).toBeTruthy();
    expect(getByText('184,2 km/h')).toBeTruthy();
  });

  it('deve exibir estado vazio quando não houver líder na classe', () => {
    const { getByText } = render(
      <CartaoLiderRota
        liderRota={{
          rotaId: 'rota-1',
          nomeRota: 'Interlagos Street',
          possuiLider: false,
          lider: null,
        }}
      />,
    );

    expect(getByText('LÍDER DA ROTA')).toBeTruthy();
    expect(getByText('Nenhum tempo verificado nesta classe')).toBeTruthy();
  });
});
