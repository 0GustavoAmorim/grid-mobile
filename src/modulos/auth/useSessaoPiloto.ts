import { useContext } from 'react';
import { ContextoSessao } from './ContextoSessao';

/**
 * Hook para acessar o estado e as ações da sessão do piloto autenticado.
 */
export function useSessaoPiloto() {
  const contexto = useContext(ContextoSessao);

  if (!contexto) {
    throw new Error('useSessaoPiloto deve ser utilizado dentro de um ProvedorSessao.');
  }

  return contexto;
}
