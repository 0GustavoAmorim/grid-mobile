import { clienteApi } from '@/compartilhado/http/clienteApi';
import { servicoAuth } from '../servicoAuth';

describe('servicoAuth', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve chamar endpoints públicos de cadastrar, entrar, renovar e sair corretamente', async () => {
    const espiao = jest.spyOn(clienteApi, 'requisitar').mockResolvedValue({} as never);

    await servicoAuth.cadastrar({
      email: 'piloto@grid.com.br',
      senha: 'Grid@2026',
      apelido: 'SennaNight',
      aceitouTermoSeguranca: true,
      versaoTermoSeguranca: '1.0',
    });
    expect(espiao).toHaveBeenCalledWith('/api/v1/auth/cadastrar', {
      metodo: 'POST',
      corpo: expect.objectContaining({ email: 'piloto@grid.com.br', apelido: 'SennaNight' }),
    });

    await servicoAuth.entrar({ email: 'piloto@grid.com.br', senha: 'Grid@2026' });
    expect(espiao).toHaveBeenCalledWith('/api/v1/auth/login', {
      metodo: 'POST',
      corpo: { email: 'piloto@grid.com.br', senha: 'Grid@2026' },
    });

    await servicoAuth.renovar('refresh-123');
    expect(espiao).toHaveBeenCalledWith('/api/v1/auth/renovar', {
      metodo: 'POST',
      corpo: { refreshToken: 'refresh-123' },
    });

    await servicoAuth.sair('refresh-123', 'acesso-123');
    expect(espiao).toHaveBeenCalledWith('/api/v1/auth/sair', {
      metodo: 'POST',
      corpo: { refreshToken: 'refresh-123' },
      tokenAcesso: 'acesso-123',
    });
  });

  it('deve chamar endpoints autenticados de perfil e aceite de termo', async () => {
    const espiao = jest.spyOn(clienteApi, 'requisitar').mockResolvedValue({} as never);

    await servicoAuth.obterPerfilEu();
    expect(espiao).toHaveBeenCalledWith('/api/v1/pilotos/eu', {
      metodo: 'GET',
      autenticado: true,
    });

    await servicoAuth.aceitarTermoSeguranca({ aceitou: true, versao: '1.0' });
    expect(espiao).toHaveBeenCalledWith('/api/v1/pilotos/eu/termo-seguranca', {
      metodo: 'POST',
      corpo: { aceitou: true, versao: '1.0' },
      autenticado: true,
    });
  });
});
