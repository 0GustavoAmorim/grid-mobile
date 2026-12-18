import * as SecureStore from 'expo-secure-store';
import { armazenamentoSeguro } from '../armazenamentoSeguro';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  getItemAsync: jest.fn().mockResolvedValue(null),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

describe('armazenamentoSeguro', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve salvar tokenAcesso e refreshToken no SecureStore', async () => {
    await armazenamentoSeguro.salvarTokens('jwt-acesso', 'jwt-refresh');

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('grid_token_acesso', 'jwt-acesso');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('grid_refresh_token', 'jwt-refresh');
  });

  it('deve ler e limpar os tokens do SecureStore', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce('token-123');
    const token = await armazenamentoSeguro.obterTokenAcesso();
    expect(token).toBe('token-123');

    await armazenamentoSeguro.limparTokens();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('grid_token_acesso');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('grid_refresh_token');
  });
});
