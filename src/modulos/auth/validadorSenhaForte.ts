interface RequisitosSenha {
  comprimentoMinimo: boolean;
  temMaiuscula: boolean;
  temMinuscula: boolean;
  temNumero: boolean;
  temSimbolo: boolean;
}

interface ResultadoValidacaoSenha {
  valida: boolean;
  requisitos: RequisitosSenha;
}

/**
 * Valida a política de senha forte exigida pela grid-api.
 */
export function validarSenhaForte(senha: string): ResultadoValidacaoSenha {
  const requisitos: RequisitosSenha = {
    comprimentoMinimo: senha.length >= 8,
    temMaiuscula: /[A-Z]/.test(senha),
    temMinuscula: /[a-z]/.test(senha),
    temNumero: /[0-9]/.test(senha),
    temSimbolo: /[^A-Za-z0-9]/.test(senha),
  };

  const valida =
    requisitos.comprimentoMinimo &&
    requisitos.temMaiuscula &&
    requisitos.temMinuscula &&
    requisitos.temNumero &&
    requisitos.temSimbolo;

  return { valida, requisitos };
}
