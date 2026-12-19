import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { FiltroClasseCarro } from '../FiltroClasseCarro';

describe('FiltroClasseCarro', () => {
  it('deve renderizar TODAS e classes D..S e notificar seleção', () => {
    const aoSelecionarClasse = jest.fn();
    const { getByRole, getByText } = render(
      <FiltroClasseCarro classeSelecionada="B" aoSelecionarClasse={aoSelecionarClasse} />,
    );

    expect(getByText('TODAS')).toBeTruthy();
    expect(getByText('D')).toBeTruthy();
    expect(getByText('C')).toBeTruthy();
    expect(getByText('B')).toBeTruthy();
    expect(getByText('A')).toBeTruthy();
    expect(getByText('S')).toBeTruthy();

    expect(getByRole('button', { name: 'Filtrar classe B' }).props.accessibilityState).toEqual({
      selected: true,
    });

    fireEvent.press(getByText('S'));
    expect(aoSelecionarClasse).toHaveBeenCalledWith('S');

    fireEvent.press(getByText('TODAS'));
    expect(aoSelecionarClasse).toHaveBeenCalledWith(null);
  });
});
