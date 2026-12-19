import { formatarDistancia } from '../formatadorDistancia';

describe('formatarDistancia', () => {
  it('deve formatar distâncias abaixo de 1000 metros em m', () => {
    expect(formatarDistancia(850)).toBe('850 m');
    expect(formatarDistancia(0)).toBe('0 m');
    expect(formatarDistancia(-10)).toBe('0 m');
  });

  it('deve formatar distâncias a partir de 1000 metros em km com vírgula', () => {
    expect(formatarDistancia(1000)).toBe('1,0 km');
    expect(formatarDistancia(4200)).toBe('4,2 km');
    expect(formatarDistancia(12750)).toBe('12,8 km');
  });
});
