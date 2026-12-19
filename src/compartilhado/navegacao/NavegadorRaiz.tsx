import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { DarkTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { TelaCadastro } from '@/modulos/auth/TelaCadastro';
import { TelaLogin } from '@/modulos/auth/TelaLogin';
import { TelaPerfilPiloto } from '@/modulos/auth/TelaPerfilPiloto';
import { TelaTermoSeguranca } from '@/modulos/auth/TelaTermoSeguranca';
import { useSessaoPiloto } from '@/modulos/auth/useSessaoPiloto';
import { TelaDisputaRota } from '@/modulos/corrida/TelaDisputaRota';
import { TelaRankingRota } from '@/modulos/corrida/TelaRankingRota';
import { TelaFormularioCarro } from '@/modulos/garagem/TelaFormularioCarro';
import { TelaGaragem } from '@/modulos/garagem/TelaGaragem';
import { TelaDetalhesRota } from '@/modulos/rotas/TelaDetalhesRota';
import { TelaListaRotas } from '@/modulos/rotas/TelaListaRotas';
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
 * Navegador raiz do aplicativo com alternância automática entre pilha autenticada e pública.
 */
export function NavegadorRaiz(): React.JSX.Element {
  const { carregandoInicial, estaAutenticado } = useSessaoPiloto();

  if (carregandoInicial) {
    return (
      <View style={estilos.splash}>
        <Text style={estilos.marca}>GRID</Text>
        <ActivityIndicator color={cores.accentPrimario} size="small" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={temaNavegacaoGrid}>
      <PilhaRaiz.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: cores.fundoBase },
          animation: 'fade',
        }}
      >
        {estaAutenticado ? (
          <>
            <PilhaRaiz.Screen name="ListaRotas" component={TelaListaRotas} />
            <PilhaRaiz.Screen name="DetalhesRota" component={TelaDetalhesRota} />
            <PilhaRaiz.Screen name="RankingRota" component={TelaRankingRota} />
            <PilhaRaiz.Screen name="DisputaRota" component={TelaDisputaRota} />
            <PilhaRaiz.Screen name="Garagem" component={TelaGaragem} />
            <PilhaRaiz.Screen name="FormularioCarro" component={TelaFormularioCarro} />
            <PilhaRaiz.Screen name="PerfilPiloto" component={TelaPerfilPiloto} />
            <PilhaRaiz.Screen name="TermoSeguranca" component={TelaTermoSeguranca} />
            <PilhaRaiz.Screen name="DiagnosticoSaude" component={TelaDiagnosticoSaude} />
          </>
        ) : (
          <>
            <PilhaRaiz.Screen name="Login" component={TelaLogin} />
            <PilhaRaiz.Screen name="Cadastro" component={TelaCadastro} />
            <PilhaRaiz.Screen name="TermoSeguranca" component={TelaTermoSeguranca} />
            <PilhaRaiz.Screen name="DiagnosticoSaude" component={TelaDiagnosticoSaude} />
          </>
        )}
      </PilhaRaiz.Navigator>
    </NavigationContainer>
  );
}

const estilos = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: cores.fundoBase,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacamentos.md,
  },
  marca: {
    ...tipografia.tituloHud,
    fontSize: 34,
    color: cores.textoPrimario,
    letterSpacing: 4,
  },
});
