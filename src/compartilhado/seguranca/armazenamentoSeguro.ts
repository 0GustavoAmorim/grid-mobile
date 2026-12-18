import * as SecureStore from 'expo-secure-store';

const CHAVE_TOKEN_ACESSO = 'grid_token_acesso';
const CHAVE_REFRESH_TOKEN = 'grid_refresh_token';

async function salvarTokens(tokenAcesso: string, refreshToken: string): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(CHAVE_TOKEN_ACESSO, tokenAcesso),
    SecureStore.setItemAsync(CHAVE_REFRESH_TOKEN, refreshToken),
  ]);
}

async function obterTokenAcesso(): Promise<string | null> {
  return SecureStore.getItemAsync(CHAVE_TOKEN_ACESSO);
}

async function obterRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(CHAVE_REFRESH_TOKEN);
}

async function limparTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(CHAVE_TOKEN_ACESSO),
    SecureStore.deleteItemAsync(CHAVE_REFRESH_TOKEN),
  ]);
}

/**
 * Armazenamento seguro de credenciais de sessão via expo-secure-store.
 */
export const armazenamentoSeguro = {
  salvarTokens,
  obterTokenAcesso,
  obterRefreshToken,
  limparTokens,
};
