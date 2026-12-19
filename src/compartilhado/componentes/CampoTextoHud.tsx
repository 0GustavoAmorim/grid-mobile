import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';

interface PropriedadesCampoTextoHud extends Omit<TextInputProps, 'style'> {
  rotulo: string;
  mensagemErro?: string | null;
}

/**
 * Campo de texto minimalista do HUD com foco ciano e feedback de validação.
 */
export function CampoTextoHud({
  rotulo,
  mensagemErro,
  onFocus,
  onBlur,
  ...propriedadesInput
}: PropriedadesCampoTextoHud): React.JSX.Element {
  const [focado, setFocado] = useState(false);

  const corBorda = mensagemErro
    ? cores.accentPerigo
    : focado
      ? cores.accentPrimario
      : cores.bordaSutil;

  return (
    <View style={estilos.container}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput
        placeholderTextColor={cores.textoSecundario}
        selectionColor={cores.accentPrimario}
        {...propriedadesInput}
        onFocus={(evento) => {
          setFocado(true);
          onFocus?.(evento);
        }}
        onBlur={(evento) => {
          setFocado(false);
          onBlur?.(evento);
        }}
        style={[estilos.entrada, { borderColor: corBorda }]}
      />
      {mensagemErro ? <Text style={estilos.erro}>{mensagemErro}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    gap: espacamentos.xxs,
  },
  rotulo: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  entrada: {
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderRadius: bordas.raioPadrao,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.sm,
    color: cores.textoPrimario,
    ...tipografia.corpo,
    minHeight: 46,
  },
  erro: {
    ...tipografia.corpo,
    fontSize: 12,
    lineHeight: 16,
    color: cores.accentPerigo,
  },
});
