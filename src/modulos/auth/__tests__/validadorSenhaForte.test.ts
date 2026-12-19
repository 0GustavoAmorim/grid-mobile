import { validarSenhaForte } from '../validadorSenhaForte';

describe('validarSenhaForte', () => {
  it('deve aprovar senha que cumpre todos os requisitos', () => {
    const resultado = validarSenhaForte('Grid@2026');
    expect(resultado.valida).toBe(true);
    expect(resultado.requisitos).toEqual({
      comprimentoMinimo: true,
      temMaiuscula: true,
      temMinuscula: true,
      temNumero: true,
      temSimbolo: true,
    });
  });

  it('deve reprovar senha curta ou sem símbolo/número/maiúscula', () => {
    expect(validarSenhaForte('Ab1!').valida).toBe(false);
    expect(validarSenhaForte('grid2026!').requisitos.temMaiuscula).toBe(false);
    expect(validarSenhaForte('GRID2026!').requisitos.temMinuscula).toBe(false);
    expect(validarSenhaForte('GridTeste!').requisitos.temNumero).toBe(false);
    expect(validarSenhaForte('Grid20260').requisitos.temSimbolo).toBe(false);
  });
});
