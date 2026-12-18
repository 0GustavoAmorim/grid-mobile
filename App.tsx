import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavegadorRaiz } from '@/compartilhado/navegacao/NavegadorRaiz';
import { cores } from '@/compartilhado/tema/cores';

/**
 * Componente raiz do aplicativo GRID Mobile.
 */
export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={cores.fundoBase} />
      <NavegadorRaiz />
    </SafeAreaProvider>
  );
}
