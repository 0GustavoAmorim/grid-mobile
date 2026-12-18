import React from 'react';
import { DarkTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { cores } from '@/compartilhado/tema/cores';
import { TelaDiagnosticoSaude } from '@/modulos/saude/TelaDiagnosticoSaude';
import { ListaParametrosRaiz } from './TiposNavegacao';

const PilhaRaiz = createNativeStackNavigator<ListaParametrosRaiz>();

const temaNavegacaoGrid: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: cores.fundoBase,
    card: cores.fundoBase,
    text: cores.textoPrimario,
    border: cores.bordaSutil,
    primary: cores.accentPrimario,
  },
};

/**
 * Navegador raiz do aplicativo com tema escuro e cabeçalho oculto por padrão.
 */
export function NavegadorRaiz(): React.JSX.Element {
  return (
    <NavigationContainer theme={temaNavegacaoGrid}>
      <PilhaRaiz.Navigator
        initialRouteName="DiagnosticoSaude"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: cores.fundoBase },
          animation: 'fade',
        }}
      >
        <PilhaRaiz.Screen name="DiagnosticoSaude" component={TelaDiagnosticoSaude} />
      </PilhaRaiz.Navigator>
    </NavigationContainer>
  );
}
