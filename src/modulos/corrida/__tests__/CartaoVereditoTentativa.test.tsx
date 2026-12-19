import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CartaoVereditoTentativa } from '../CartaoVereditoTentativa';
import { TentativaCorrida } from '../TentativaCorrida';

const tentativaBase: TentativaCorrida = {
  id: 'tent-1',
  rotaId: 'rota-1',
  pilotoId: 'piloto-1',
  status: 'Verificada',
  motivoRejeicao: null,
  iniciadaEm: '2026-12-19T13:00:00Z',
  finalizadaEm: '2026-12-19T13:01:23Z',
  tempoTotal: '00:01:23.4500000',
  velocidadeMediaKmh: 112.4,
  velocidadeMaximaKmh: 178.9,
  zeroACemSegundos: 4.85,
  distanciaPercorridaMetros: 2500,
  quantidadePontos: 83,
  criadoEm: '2026-12-19T13:01:24Z',
  carroId: 'carro-1',
  classeCarro: 'B',
};

describe('CartaoVereditoTentativa', () => {
  it('deve exibir tentativa verificada com telemetria e acionar botões', () => {
    const aoVerRanking = jest.fn();
    const aoTentarNovamente = jest.fn();
    const aoVoltar = jest.fn();

    const { getByText } = render(
      <CartaoVereditoTentativa
        tentativa={tentativaBase}
        aoVerRanking={aoVerRanking}
        aoTentarNovamente={aoTentarNovamente}
        aoVoltar={aoVoltar}
      />,
    );

    expect(getByText('TENTATIVA VERIFICADA')).toBeTruthy();
    expect(getByText('CLASSE B')).toBeTruthy();
    expect(getByText('00:01:23.4500000')).toBeTruthy();
    expect(getByText('112,4 km/h')).toBeTruthy();
    expect(getByText('178,9 km/h')).toBeTruthy();
    expect(getByText('4,85 s')).toBeTruthy();

    fireEvent.press(getByText('VER RANKING'));
    expect(aoVerRanking).toHaveBeenCalledTimes(1);

    fireEvent.press(getByText('NOVA TENTATIVA'));
    expect(aoTentarNovamente).toHaveBeenCalledTimes(1);

    fireEvent.press(getByText('VOLTAR'));
    expect(aoVoltar).toHaveBeenCalledTimes(1);
  });

  it('deve exibir motivo de rejeição quando tentativa for rejeitada', () => {
    const { getByText } = render(
      <CartaoVereditoTentativa
        tentativa={{
          ...tentativaBase,
          status: 'Rejeitada',
          motivoRejeicao: 'Desvio de trajeto acima da tolerância.',
          zeroACemSegundos: null,
        }}
        aoVerRanking={jest.fn()}
        aoTentarNovamente={jest.fn()}
        aoVoltar={jest.fn()}
      />,
    );

    expect(getByText('TENTATIVA REJEITADA')).toBeTruthy();
    expect(getByText('MOTIVO DA REJEIÇÃO')).toBeTruthy();
    expect(getByText('Desvio de trajeto acima da tolerância.')).toBeTruthy();
  });
});
