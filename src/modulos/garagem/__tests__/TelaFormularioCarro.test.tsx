import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { CarroGaragem } from '../CarroGaragem';
import { servicoCatalogoVeiculos } from '../servicoCatalogoVeiculos';
import { servicoGaragem } from '../servicoGaragem';
import { TelaFormularioCarro } from '../TelaFormularioCarro';

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, props, children),
  };
});

function criarPropsNavegacao(carro?: CarroGaragem) {
  return {
    navigation: {
      canGoBack: jest.fn(() => true),
      goBack: jest.fn(),
      navigate: jest.fn(),
    } as never,
    route: {
      key: 'FormularioCarro',
      name: 'FormularioCarro',
      params: carro ? { carro } : undefined,
    } as never,
  };
}

describe('TelaFormularioCarro', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(servicoCatalogoVeiculos, 'listarMarcas').mockResolvedValue([
      { codigo: '23', rotulo: 'Chevrolet' },
      { codigo: '25', rotulo: 'Honda' },
    ]);
    jest.spyOn(servicoCatalogoVeiculos, 'listarModelosPorMarca').mockResolvedValue([
      { codigo: '101', rotulo: 'Camaro SS' },
    ]);
    jest.spyOn(servicoCatalogoVeiculos, 'listarAnosPorModelo').mockResolvedValue([
      { codigo: '2023', rotulo: '2023' },
      { codigo: '2022', rotulo: '2022' },
    ]);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('deve selecionar Marca -> Modelo -> Ano em cascata, simular classe e cadastrar', async () => {
    const spySimular = jest.spyOn(servicoGaragem, 'simularClasse').mockResolvedValue({
      potenciaCv: 461,
      pesoKg: 1700,
      relacaoPesoPotenciaKgPorCv: 3.69,
      relacaoPotenciaPesoCvPorTon: 271.2,
      classe: 'A',
      descricaoFaixa: 'Alta performance',
    });

    const spyCadastrar = jest.spyOn(servicoGaragem, 'cadastrarCarro').mockResolvedValue({
      id: 'carro-1',
      pilotoId: 'piloto-1',
      marca: 'Chevrolet',
      modelo: 'Camaro SS',
      ano: 2023,
      tracao: 'RWD',
      potenciaCv: 461,
      pesoKg: 1700,
      preparacao: 'Original',
      relacaoPesoPotenciaKgPorCv: 3.69,
      relacaoPotenciaPesoCvPorTon: 271.2,
      classe: 'A',
      urlFoto: null,
      principal: true,
      criadoEm: '2026-12-19T15:00:00Z',
      atualizadoEm: '2026-12-19T15:00:00Z',
    });

    const props = criarPropsNavegacao();
    const nav = props.navigation as { goBack: jest.Mock };
    const { getByPlaceholderText, getByText } = render(<TelaFormularioCarro {...props} />);

    await waitFor(() => {
      expect(servicoCatalogoVeiculos.listarMarcas).toHaveBeenCalledTimes(1);
    });

    // 1. Selecionar Marca: Chevrolet
    fireEvent.press(getByText('Selecione a marca'));
    fireEvent.press(getByText('Chevrolet'));

    await waitFor(() => {
      expect(servicoCatalogoVeiculos.listarModelosPorMarca).toHaveBeenCalledWith('23');
    });

    // 2. Selecionar Modelo: Camaro SS
    fireEvent.press(getByText('Selecione o modelo'));
    fireEvent.press(getByText('Camaro SS'));

    await waitFor(() => {
      expect(servicoCatalogoVeiculos.listarAnosPorModelo).toHaveBeenCalledWith('23', '101');
    });

    // 3. Selecionar Ano: 2023
    fireEvent.press(getByText('Selecione o ano'));
    fireEvent.press(getByText('2023'));

    fireEvent.changeText(getByPlaceholderText('206'), '461');
    fireEvent.changeText(getByPlaceholderText('1320'), '1700');
    fireEvent.press(getByText('RWD'));

    await act(async () => {
      jest.advanceTimersByTime(450);
    });

    await waitFor(() => {
      expect(spySimular).toHaveBeenCalledWith({ potenciaCv: 461, pesoKg: 1700 });
    });

    expect(getByText('3,69 kg/cv')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByText('CADASTRAR CARRO'));
    });

    expect(spyCadastrar).toHaveBeenCalledWith({
      marca: 'Chevrolet',
      modelo: 'Camaro SS',
      ano: 2023,
      tracao: 'RWD',
      potenciaCv: 461,
      pesoKg: 1700,
      preparacao: 'Original',
    });
    expect(nav.goBack).toHaveBeenCalledTimes(1);
  });

  it('deve validar seleção obrigatória de marca e modelo antes de enviar', async () => {
    const { getByText } = render(<TelaFormularioCarro {...criarPropsNavegacao()} />);

    await act(async () => {
      fireEvent.press(getByText('CADASTRAR CARRO'));
    });

    expect(getByText('Selecione a marca e o modelo do veículo.')).toBeTruthy();
  });

  it('deve preencher dados em modo edição e chamar atualizarCarro', async () => {
    jest.spyOn(servicoGaragem, 'simularClasse').mockResolvedValue({
      potenciaCv: 330,
      pesoKg: 1560,
      relacaoPesoPotenciaKgPorCv: 4.73,
      relacaoPotenciaPesoCvPorTon: 211.5,
      classe: 'A',
      descricaoFaixa: 'Alta performance',
    });

    const carroEdicao: CarroGaragem = {
      id: 'carro-99',
      pilotoId: 'piloto-1',
      marca: 'Nissan',
      modelo: 'Skyline R34',
      ano: 1999,
      tracao: 'AWD',
      potenciaCv: 330,
      pesoKg: 1560,
      preparacao: 'Stage2',
      relacaoPesoPotenciaKgPorCv: 4.73,
      relacaoPotenciaPesoCvPorTon: 211.5,
      classe: 'A',
      urlFoto: null,
      principal: true,
      criadoEm: '2026-12-19T15:00:00Z',
      atualizadoEm: '2026-12-19T15:00:00Z',
    };

    const spyAtualizar = jest
      .spyOn(servicoGaragem, 'atualizarCarro')
      .mockResolvedValue(carroEdicao);

    const props = criarPropsNavegacao(carroEdicao);
    const nav = props.navigation as { goBack: jest.Mock };
    const { getByText } = render(<TelaFormularioCarro {...props} />);

    expect(getByText('EDITAR CARRO')).toBeTruthy();
    expect(getByText('Nissan')).toBeTruthy();
    expect(getByText('Skyline R34')).toBeTruthy();
    expect(getByText('1999')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByText('SALVAR ALTERAÇÕES'));
    });

    expect(spyAtualizar).toHaveBeenCalledWith('carro-99', {
      marca: 'Nissan',
      modelo: 'Skyline R34',
      ano: 1999,
      tracao: 'AWD',
      potenciaCv: 330,
      pesoKg: 1560,
      preparacao: 'Stage2',
      urlFoto: null,
    });
    expect(nav.goBack).toHaveBeenCalledTimes(1);
  });
});
