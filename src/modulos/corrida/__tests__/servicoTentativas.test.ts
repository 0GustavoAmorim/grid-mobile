import { clienteApi } from '@/compartilhado/http/clienteApi';
import { servicoTentativas } from '../servicoTentativas';

describe('servicoTentativas', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve enviar tentativa autenticada para POST /api/v1/rotas/{rotaId}/tentativas', async () => {
    const tentativaMock = {
      id: 'tent-1',
      status: 'Verificada',
    };
    const spyRequisitar = jest
      .spyOn(clienteApi, 'requisitar')
      .mockResolvedValue(tentativaMock);

    const payload = {
      pontos: [
        {
          sequencia: 1,
          longitude: -46.63,
          latitude: -23.55,
          velocidadeKmh: 60,
          direcaoGraus: 90,
          registradoEm: '2026-12-19T10:00:00.000Z',
        },
        {
          sequencia: 2,
          longitude: -46.64,
          latitude: -23.56,
          velocidadeKmh: 80,
          direcaoGraus: 92,
          registradoEm: '2026-12-19T10:00:01.000Z',
        },
      ],
      carroId: null,
    };

    const resultado = await servicoTentativas.registrarTentativa('rota-1', payload);

    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/rotas/rota-1/tentativas', {
      metodo: 'POST',
      corpo: payload,
      autenticado: true,
    });
    expect(resultado).toEqual(tentativaMock);
  });

  it('deve consultar tentativa autenticada via GET /api/v1/tentativas/{id}', async () => {
    const spyRequisitar = jest
      .spyOn(clienteApi, 'requisitar')
      .mockResolvedValue({ id: 'tent-1' });

    await servicoTentativas.obterTentativa('tent-1');

    expect(spyRequisitar).toHaveBeenCalledWith('/api/v1/tentativas/tent-1', {
      metodo: 'GET',
      autenticado: true,
    });
  });
});
