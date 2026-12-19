import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const CHAVE_TOKEN_ACESSO = 'grid_token_acesso';
const CHAVE_REFRESH_TOKEN = 'grid_refresh_token';

const memoriaWeb = new Map<string, string>();

function usarFallbackWeb(): boolean {
  return Platform.OS === 'web';
}

async function salvarTokens(tokenAcesso: string, refreshToken: string): Promise<void> {
  if (usarFallbackWeb()) {
    memoriaWeb.set(CHAVE_TOKEN_ACESSO, tokenAcesso);
    memoriaWeb.set(CHAVE_REFRESH_TOKEN, refreshToken);
    return;
  }

  await Promise.all([
    SecureStore.setItemAsync(CHAVE_TOKEN_ACESSO, tokenAcesso),
    SecureStore.setItemAsync(CHAVE_REFRESH_TOKEN, refreshToken),
  ]);
}

async function obterTokenAcesso(): Promise<string | null> {
  if (usarFallbackWeb()) {
    return memoriaWeb.get(CHAVE_TOKEN_ACESSO) ?? null;
  }

  return SecureStore.getItemAsync(CHAVE_TOKEN_ACESSO);
}

async function obterRefreshToken(): Promise<string | null> {
  if (usarFallbackWeb()) {
    return memoriaWeb.get(CHAVE_REFRESH_TOKEN) ?? null;
  }

  return SecureStore.getItemAsync(CHAVE_REFRESH_TOKEN);
}

async function limparTokens(): Promise<void> {
  if (usarFallbackWeb()) {
    memoriaWeb.delete(CHAVE_TOKEN_ACESSO);
    memoriaWeb.delete(CHAVE_REFRESH_TOKEN);
    return;
  }

  await Promise.all([
    SecureStore.deleteItemAsync(CHAVE_TOKEN_ACESSO),
    SecureStore.deleteItemAsync(CHAVE_REFRESH_TOKEN),
  ]);
}

/**
 * Armazenamento seguro de credenciais de sessão via expo-secure-store
 * (com fallback apenas em memória para pré-visualização local no navegador).
 */
export const armazenamentoSeguro = {
  salvarTokens,
  obterTokenAcesso,
  obterRefreshToken,
  limparTokens,
};
