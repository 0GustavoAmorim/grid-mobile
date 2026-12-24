import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { FiltroRaioProximidade } from '../FiltroRaioProximidade';

describe('FiltroRaioProximidade', () => {
  it('deve renderizar TODAS e raios em km e notificar seleção', () => {
    const aoSelecionarRaioKm = jest.fn();
    const { getByRole, getByText } = render(
      <FiltroRaioProximidade raioKmSelecionado={10} aoSelecionarRaioKm={aoSelecionarRaioKm} />,
    );

    expect(getByText('TODAS')).toBeTruthy();
    expect(getByText('5 KM')).toBeTruthy();
    expect(getByText('10 KM')).toBeTruthy();
    expect(getByText('25 KM')).toBeTruthy();
    expect(getByText('50 KM')).toBeTruthy();

    expect(
      getByRole('button', { name: 'Filtrar rotas: 10 KM' }).props.accessibilityState,
    ).toMatchObject({
      selected: true,
    });

    fireEvent.press(getByText('25 KM'));
    expect(aoSelecionarRaioKm).toHaveBeenCalledWith(25);

    fireEvent.press(getByText('TODAS'));
    expect(aoSelecionarRaioKm).toHaveBeenCalledWith(null);
  });

  it('deve desabilitar chips enquanto localizacao estiver carregando', () => {
    const aoSelecionarRaioKm = jest.fn();
    const { getByText } = render(
      <FiltroRaioProximidade
        raioKmSelecionado={null}
        carregandoLocalizacao
        aoSelecionarRaioKm={aoSelecionarRaioKm}
      />,
    );

    fireEvent.press(getByText('5 KM'));
    expect(aoSelecionarRaioKm).not.toHaveBeenCalled();
  });
});
