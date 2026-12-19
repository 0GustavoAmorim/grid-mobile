import { servicoCatalogoVeiculos } from '../servicoCatalogoVeiculos';

describe('servicoCatalogoVeiculos', () => {
  const fetchOriginal = globalThis.fetch;

  beforeEach(() => {
    servicoCatalogoVeiculos.limparCacheCatalogo();
  });

  afterEach(() => {
    globalThis.fetch = fetchOriginal;
    jest.restoreAllMocks();
  });

  it('deve consultar API FIPE e deduplicar/ordenar anos ignorando 32000 Zero KM', async () => {
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ codigo: '23', nome: 'GM - Chevrolet' }],
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          modelos: [{ codigo: 101, nome: 'Camaro SS' }],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          { codigo: '32000-1', nome: 'Zero KM Gasolina' },
          { codigo: '2020-1', nome: '2020 Gasolina' },
          { codigo: '2022-1', nome: '2022 Gasolina' },
          { codigo: '2022-5', nome: '2022 Flex' },
        ],
      } as Response);

    const marcas = await servicoCatalogoVeiculos.listarMarcas();
    expect(marcas).toEqual([{ codigo: '23', rotulo: 'GM - Chevrolet' }]);

    const modelos = await servicoCatalogoVeiculos.listarModelosPorMarca('23');
    expect(modelos).toEqual([{ codigo: '101', rotulo: 'Camaro SS' }]);

    const anos = await servicoCatalogoVeiculos.listarAnosPorModelo('23', '101');
    expect(anos).toEqual([
      { codigo: '2022', rotulo: '2022' },
      { codigo: '2020', rotulo: '2020' },
    ]);
  });

  it('deve usar catálogo de fallback offline quando API FIPE falhar', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('Sem rede'));

    const marcas = await servicoCatalogoVeiculos.listarMarcas();
    const chevrolet = marcas.find((item) => item.rotulo === 'Chevrolet');
    expect(chevrolet).toBeDefined();

    const modelos = await servicoCatalogoVeiculos.listarModelosPorMarca(chevrolet!.codigo);
    const camaro = modelos.find((item) => item.rotulo === 'Camaro SS');
    expect(camaro).toBeDefined();

    const anos = await servicoCatalogoVeiculos.listarAnosPorModelo(
      chevrolet!.codigo,
      camaro!.codigo,
    );
    expect(anos[0]).toEqual({ codigo: '2024', rotulo: '2024' });
  });
});
