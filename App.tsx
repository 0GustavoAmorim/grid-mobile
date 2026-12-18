import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavegadorRaiz } from '@/compartilhado/navegacao/NavegadorRaiz';
import { cores } from '@/compartilhado/tema/cores';
import { ProvedorSessao } from '@/modulos/auth/ContextoSessao';

/**
 * Componente raiz do aplicativo GRID Mobile.
 */
export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <ProvedorSessao>
        <StatusBar style="light" backgroundColor={cores.fundoBase} />
        <NavegadorRaiz />
      </ProvedorSessao>
    </SafeAreaProvider>
  );
}
