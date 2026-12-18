import { Platform, TextStyle } from 'react-native';

const familiaMonoespacada = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

/**
 * Tokens tipográficos para HUD minimalista e leitura estável em movimento.
 */
export const tipografia = {
  tituloHud: {
    fontSize: 20,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  } satisfies TextStyle,
  subtituloHud: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  } satisfies TextStyle,
  rotuloPequeno: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  } satisfies TextStyle,
  valorNumerico: {
    fontSize: 28,
    fontWeight: '900',
    fontFamily: familiaMonoespacada,
    fontVariant: ['tabular-nums'],
  } satisfies TextStyle,
  valorNumericoMedio: {
    fontSize: 18,
    fontWeight: '800',
    fontFamily: familiaMonoespacada,
    fontVariant: ['tabular-nums'],
  } satisfies TextStyle,
  corpo: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  } satisfies TextStyle,
  botaoAcao: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  } satisfies TextStyle,
} as const;
