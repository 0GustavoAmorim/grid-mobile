import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { OpcaoSeletor } from '../OpcaoSeletor';
import { SeletorBuscavelHud } from '../SeletorBuscavelHud';

const opcoesExemplo: OpcaoSeletor[] = [
  { codigo: '1', rotulo: 'Chevrolet' },
  { codigo: '2', rotulo: 'Citroën' },
  { codigo: '3', rotulo: 'Honda' },
];

describe('SeletorBuscavelHud', () => {
  it('deve abrir o modal, filtrar ignorando acentos/maiúsculas e selecionar opção válida', () => {
    const aoSelecionar = jest.fn();
    const { getByPlaceholderText, getByText, queryByText } = render(
      <SeletorBuscavelHud
        rotulo="MARCA"
        placeholder="Selecione a marca"
        valorSelecionado={null}
        opcoes={opcoesExemplo}
        aoSelecionar={aoSelecionar}
      />,
    );

    fireEvent.press(getByText('Selecione a marca'));

    const campoBusca = getByPlaceholderText('Digite para filtrar...');
    fireEvent.changeText(campoBusca, 'citroen');

    expect(getByText('Citroën')).toBeTruthy();
    expect(queryByText('Honda')).toBeNull();

    fireEvent.press(getByText('Citroën'));
    expect(aoSelecionar).toHaveBeenCalledWith({ codigo: '2', rotulo: 'Citroën' });
  });

  it('deve exibir estado vazio quando filtro não encontrar resultados', () => {
    const { getByPlaceholderText, getByText } = render(
      <SeletorBuscavelHud
        rotulo="MARCA"
        placeholder="Selecione a marca"
        valorSelecionado={null}
        opcoes={opcoesExemplo}
        aoSelecionar={jest.fn()}
      />,
    );

    fireEvent.press(getByText('Selecione a marca'));
    fireEvent.changeText(getByPlaceholderText('Digite para filtrar...'), 'Inexistente');

    expect(getByText('Nenhuma opção encontrada')).toBeTruthy();
  });
});
