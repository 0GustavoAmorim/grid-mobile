interface ModeloFallback {
  codigo: string;
  nome: string;
  anos: number[];
}

interface MarcaFallback {
  codigo: string;
  nome: string;
  modelos: ModeloFallback[];
}

/**
 * Catálogo enxuto offline para fallback quando a API FIPE estiver indisponível.
 */
export const catalogoVeiculosFallback: readonly MarcaFallback[] = [
  {
    codigo: 'fb-chevrolet',
    nome: 'Chevrolet',
    modelos: [
      { codigo: 'fb-chevrolet-camaro', nome: 'Camaro SS', anos: [2024, 2023, 2022, 2020, 2018] },
      { codigo: 'fb-chevrolet-cruze', nome: 'Cruze Sport6 RS', anos: [2023, 2022, 2021, 2020] },
      { codigo: 'fb-chevrolet-onix', nome: 'Onix RS', anos: [2024, 2023, 2022, 2021] },
    ],
  },
  {
    codigo: 'fb-vw',
    nome: 'Volkswagen',
    modelos: [
      { codigo: 'fb-vw-golf-gti', nome: 'Golf GTI', anos: [2021, 2020, 2019, 2018, 2017] },
      { codigo: 'fb-vw-jetta-gli', nome: 'Jetta GLI', anos: [2024, 2023, 2022, 2021, 2020] },
      { codigo: 'fb-vw-polo-gts', nome: 'Polo GTS', anos: [2024, 2023, 2022, 2021, 2020] },
    ],
  },
  {
    codigo: 'fb-honda',
    nome: 'Honda',
    modelos: [
      { codigo: 'fb-honda-civic-si', nome: 'Civic Si', anos: [2021, 2020, 2019, 2018, 2015] },
      { codigo: 'fb-honda-civic-type-r', nome: 'Civic Type R', anos: [2024, 2023] },
      { codigo: 'fb-honda-civic-touring', nome: 'Civic Touring', anos: [2021, 2020, 2019, 2018] },
    ],
  },
  {
    codigo: 'fb-bmw',
    nome: 'BMW',
    modelos: [
      { codigo: 'fb-bmw-m2', nome: 'M2 Competition', anos: [2024, 2023, 2021, 2020, 2019] },
      { codigo: 'fb-bmw-m3', nome: 'M3 Competition', anos: [2024, 2023, 2022, 2021] },
      { codigo: 'fb-bmw-320i', nome: '320i M Sport', anos: [2024, 2023, 2022, 2021, 2020] },
    ],
  },
  {
    codigo: 'fb-porsche',
    nome: 'Porsche',
    modelos: [
      { codigo: 'fb-porsche-911-gt3', nome: '911 GT3', anos: [2024, 2023, 2022, 2019] },
      { codigo: 'fb-porsche-718-cayman', nome: '718 Cayman GT4', anos: [2023, 2022, 2021, 2020] },
    ],
  },
  {
    codigo: 'fb-audi',
    nome: 'Audi',
    modelos: [
      { codigo: 'fb-audi-rs3', nome: 'RS3 Sedan', anos: [2024, 2023, 2020, 2019, 2018] },
      { codigo: 'fb-audi-s3', nome: 'S3 Sportback', anos: [2022, 2020, 2019, 2018] },
    ],
  },
  {
    codigo: 'fb-ford',
    nome: 'Ford',
    modelos: [
      { codigo: 'fb-ford-mustang', nome: 'Mustang GT', anos: [2024, 2023, 2022, 2021, 2020] },
    ],
  },
  {
    codigo: 'fb-fiat',
    nome: 'Fiat',
    modelos: [
      { codigo: 'fb-fiat-pulse-abarth', nome: 'Pulse Abarth', anos: [2024, 2023] },
      { codigo: 'fb-fiat-punto-tjet', nome: 'Punto T-Jet', anos: [2016, 2015, 2014, 2013] },
    ],
  },
  {
    codigo: 'fb-mitsubishi',
    nome: 'Mitsubishi',
    modelos: [
      { codigo: 'fb-mitsubishi-evo-x', nome: 'Lancer Evolution X', anos: [2016, 2015, 2014, 2013] },
    ],
  },
  {
    codigo: 'fb-subaru',
    nome: 'Subaru',
    modelos: [
      { codigo: 'fb-subaru-wrx-sti', nome: 'WRX STI', anos: [2021, 2020, 2019, 2018, 2017] },
    ],
  },
];
