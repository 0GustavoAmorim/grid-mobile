import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { CarroGaragem } from '../CarroGaragem';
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
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('deve simular classe em tempo real com debounce de 400ms e cadastrar veículo', async () => {
    const spySimular = jest.spyOn(servicoGaragem, 'simularClasse').mockResolvedValue({
      potenciaCv: 206,
      pesoKg: 1320,
      relacaoPesoPotenciaKgPorCv: 6.41,
      relacaoPotenciaPesoCvPorTon: 156.1,
      classe: 'B',
      descricaoFaixa: 'Esportivo intermediário',
    });

    const spyCadastrar = jest.spyOn(servicoGaragem, 'cadastrarCarro').mockResolvedValue({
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
      principal: true,
      criadoEm: '2026-12-19T15:00:00Z',
      atualizadoEm: '2026-12-19T15:00:00Z',
    });

    const props = criarPropsNavegacao();
    const nav = props.navigation as { goBack: jest.Mock };
    const { getByPlaceholderText, getByText } = render(<TelaFormularioCarro {...props} />);

    fireEvent.changeText(getByPlaceholderText('ex: Honda'), 'Honda');
    fireEvent.changeText(getByPlaceholderText('ex: Civic Si'), 'Civic Si');
    fireEvent.changeText(getByPlaceholderText('2020'), '2020');
    fireEvent.changeText(getByPlaceholderText('206'), '206');
    fireEvent.changeText(getByPlaceholderText('1320'), '1320');
    fireEvent.press(getByText('STAGE1'));

    await act(async () => {
      jest.advanceTimersByTime(450);
    });

    await waitFor(() => {
      expect(spySimular).toHaveBeenCalledWith({ potenciaCv: 206, pesoKg: 1320 });
    });

    expect(getByText('6,41 kg/cv')).toBeTruthy();
    expect(getByText('156,1 cv/ton')).toBeTruthy();
    expect(getByText('Esportivo intermediário')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByText('CADASTRAR CARRO'));
    });

    expect(spyCadastrar).toHaveBeenCalledWith({
      marca: 'Honda',
      modelo: 'Civic Si',
      ano: 2020,
      tracao: 'FWD',
      potenciaCv: 206,
      pesoKg: 1320,
      preparacao: 'Stage1',
    });
    expect(nav.goBack).toHaveBeenCalledTimes(1);
  });

  it('deve validar campos obrigatórios antes de enviar', async () => {
    const { getByText } = render(<TelaFormularioCarro {...criarPropsNavegacao()} />);

    await act(async () => {
      fireEvent.press(getByText('CADASTRAR CARRO'));
    });

    expect(getByText('Informe a marca e o modelo do veículo.')).toBeTruthy();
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
