import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { clienteApi } from '@/compartilhado/http/clienteApi';
import { servicoSaude } from '../servicoSaude';
import { TelaDiagnosticoSaude } from '../TelaDiagnosticoSaude';

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, props, children),
  };
});

describe('TelaDiagnosticoSaude', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve renderizar estado de carregamento e exibir telemetria de sucesso ao consultar /health', async () => {
    jest.spyOn(clienteApi, 'obterUrlBase').mockReturnValue('http://localhost:5000');
    jest.spyOn(servicoSaude, 'verificarSaude').mockResolvedValue({
      saudavel: true,
      statusTexto: 'Healthy',
      latenciaMs: 14,
      urlApi: 'http://localhost:5000',
      verificadoEm: '18:00:00',
    });

    const { getByText, queryByText } = render(<TelaDiagnosticoSaude />);

    expect(getByText('GRID')).toBeTruthy();
    expect(getByText('DIAGNÓSTICO DE SISTEMA // FATIA M0')).toBeTruthy();
    expect(getByText('VERIFICANDO TELEMETRIA...')).toBeTruthy();

    await waitFor(() => {
      expect(getByText('API OPERACIONAL (Healthy)')).toBeTruthy();
    });

    expect(getByText('14 ms')).toBeTruthy();
    expect(getByText('GET /health')).toBeTruthy();
    expect(getByText('http://localhost:5000')).toBeTruthy();
    expect(getByText('CONEXÃO ESTABELECIDA')).toBeTruthy();
    expect(getByText('Última resposta às 18:00:00.')).toBeTruthy();
    expect(queryByText('FALHA NA CONEXÃO')).toBeNull();
  });

  it('deve exibir detalhes de ErroApi quando verificação de saúde falhar', async () => {
    jest.spyOn(clienteApi, 'obterUrlBase').mockReturnValue('http://localhost:5000');
    jest
      .spyOn(servicoSaude, 'verificarSaude')
      .mockRejectedValue(ErroApi.deRede('REDE_INDISPONIVEL', 'Servidor inacessível.'));

    const { getByText } = render(<TelaDiagnosticoSaude />);

    await waitFor(() => {
      expect(getByText('FALHA NA CONEXÃO')).toBeTruthy();
    });

    expect(getByText('-- ms')).toBeTruthy();
    expect(getByText('CÓDIGO: REDE_INDISPONIVEL')).toBeTruthy();
    expect(getByText('Servidor inacessível.')).toBeTruthy();
  });

  it('deve exibir erro inesperado quando exceção não for ErroApi', async () => {
    jest.spyOn(clienteApi, 'obterUrlBase').mockReturnValue('http://localhost:5000');
    jest.spyOn(servicoSaude, 'verificarSaude').mockRejectedValue(new Error('Falha genérica'));

    const { getByText } = render(<TelaDiagnosticoSaude />);

    await waitFor(() => {
      expect(getByText('CÓDIGO: ERRO_INESPERADO')).toBeTruthy();
    });

    expect(getByText('Não foi possível consultar a saúde da API.')).toBeTruthy();
  });

  it('deve permitir testar novamente pelo botão e atualizar de erro para sucesso', async () => {
    jest.spyOn(clienteApi, 'obterUrlBase').mockReturnValue('http://localhost:5000');
    const espiao = jest
      .spyOn(servicoSaude, 'verificarSaude')
      .mockRejectedValueOnce(ErroApi.deRede('TEMPO_ESGOTADO', 'Timeout inicial.'))
      .mockResolvedValueOnce({
        saudavel: true,
        statusTexto: 'Online',
        latenciaMs: 9,
        urlApi: 'http://localhost:5000',
        verificadoEm: '18:05:00',
      });

    const { getByRole, getByText } = render(<TelaDiagnosticoSaude />);

    await waitFor(() => {
      expect(getByText('CÓDIGO: TEMPO_ESGOTADO')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: 'Testar conexão GET /health' }));

    await waitFor(() => {
      expect(getByText('API OPERACIONAL (Online)')).toBeTruthy();
    });

    expect(espiao).toHaveBeenCalledTimes(2);
    expect(getByText('9 ms')).toBeTruthy();
  });
});
