import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CarroGaragem } from '../CarroGaragem';
import { CartaoCarroGaragem } from '../CartaoCarroGaragem';

const carroBase: CarroGaragem = {
  id: 'carro-1',
  pilotoId: 'piloto-1',
  marca: 'Honda',
  modelo: 'Civic Si',
  ano: 2020,
  tracao: 'FWD',
  potenciaCv: 206,
  pesoKg: 1320,
  preparacao: 'Stage1',
  relacaoPesoPotenciaKgPorCv: 6.41,
  relacaoPotenciaPesoCvPorTon: 156.1,
  classe: 'B',
  urlFoto: null,
  principal: false,
  criadoEm: '2026-12-19T15:00:00Z',
  atualizadoEm: '2026-12-19T15:00:00Z',
};

describe('CartaoCarroGaragem', () => {
  it('deve exibir especificações, definir principal, editar e exigir confirmação para remover', () => {
    const aoDefinirPrincipal = jest.fn();
    const aoEditar = jest.fn();
    const aoRemover = jest.fn();

    const { getByText, queryByText } = render(
      <CartaoCarroGaragem
        carro={carroBase}
        aoDefinirPrincipal={aoDefinirPrincipal}
        aoEditar={aoEditar}
        aoRemover={aoRemover}
      />,
    );

    expect(getByText('Honda Civic Si')).toBeTruthy();
    expect(getByText('2020 • FWD • STAGE1')).toBeTruthy();
    expect(getByText('CLASSE B')).toBeTruthy();
    expect(getByText('206 cv')).toBeTruthy();
    expect(getByText('1320 kg')).toBeTruthy();
    expect(getByText('6,41 kg/cv')).toBeTruthy();
    expect(queryByText('PRINCIPAL')).toBeNull();

    fireEvent.press(getByText('DEFINIR PRINCIPAL'));
    expect(aoDefinirPrincipal).toHaveBeenCalledWith('carro-1');

    fireEvent.press(getByText('EDITAR'));
    expect(aoEditar).toHaveBeenCalledWith(carroBase);

    fireEvent.press(getByText('REMOVER'));
    expect(aoRemover).not.toHaveBeenCalled();

    fireEvent.press(getByText('CONFIRMAR'));
    expect(aoRemover).toHaveBeenCalledWith('carro-1');
  });

  it('deve exibir badge PRINCIPAL e ocultar botão DEFINIR PRINCIPAL quando principal for true', () => {
    const { getByText, queryByText } = render(
      <CartaoCarroGaragem
        carro={{ ...carroBase, principal: true }}
        aoDefinirPrincipal={jest.fn()}
        aoEditar={jest.fn()}
        aoRemover={jest.fn()}
      />,
    );

    expect(getByText('PRINCIPAL')).toBeTruthy();
    expect(queryByText('DEFINIR PRINCIPAL')).toBeNull();
  });
});
