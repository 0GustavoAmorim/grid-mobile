import { clienteApi } from '@/compartilhado/http/clienteApi';
import { servicoSaude } from '../servicoSaude';

describe('servicoSaude', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve retornar status saudável ao consultar GET /health', async () => {
    jest.spyOn(clienteApi, 'requisitar').mockResolvedValue('Healthy');
    jest.spyOn(clienteApi, 'obterUrlBase').mockReturnValue('http://localhost:5000');

    const resultado = await servicoSaude.verificarSaude();

    expect(clienteApi.requisitar).toHaveBeenCalledWith('/health');
    expect(resultado.saudavel).toBe(true);
    expect(resultado.statusTexto).toBe('Healthy');
    expect(resultado.urlApi).toBe('http://localhost:5000');
    expect(resultado.latenciaMs).toBeGreaterThanOrEqual(1);
  });

  it('deve extrair status de objeto JSON e aplicar fallback Online quando ausente', async () => {
    jest.spyOn(clienteApi, 'obterUrlBase').mockReturnValue('http://localhost:5000');
    jest.spyOn(clienteApi, 'requisitar').mockResolvedValueOnce({ status: 'Degraded' });

    const comObjeto = await servicoSaude.verificarSaude();
    expect(comObjeto.statusTexto).toBe('Degraded');

    jest.spyOn(clienteApi, 'requisitar').mockResolvedValueOnce({});
    const comFallback = await servicoSaude.verificarSaude();
    expect(comFallback.statusTexto).toBe('Online');
  });

  it('deve propagar erro quando clienteApi.requisitar falhar', async () => {
    jest.spyOn(clienteApi, 'requisitar').mockRejectedValue(new Error('Falha de rede'));

    await expect(servicoSaude.verificarSaude()).rejects.toThrow('Falha de rede');
  });
});
