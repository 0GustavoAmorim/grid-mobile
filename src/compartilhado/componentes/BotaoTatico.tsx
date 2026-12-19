import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';

type VarianteBotao = 'primario' | 'disputa' | 'secundario';

interface PropriedadesBotaoTatico {
  titulo: string;
  aoPressionar: () => void;
  variante?: VarianteBotao;
  carregando?: boolean;
  desabilitado?: boolean;
  acessibilidadeRotulo?: string;
}

/**
 * Botão tático padrão do Design System HUD Clean Street Racing.
 */
export function BotaoTatico({
  titulo,
  aoPressionar,
  variante = 'primario',
  carregando = false,
  desabilitado = false,
  acessibilidadeRotulo,
}: PropriedadesBotaoTatico): React.JSX.Element {
  const estaInativo = carregando || desabilitado;

  const estiloFundo =
    variante === 'primario'
      ? estilos.fundoPrimario
      : variante === 'disputa'
        ? estilos.fundoDisputa
        : estilos.fundoSecundario;

  const corTexto = variante === 'primario' ? cores.fundoBase : cores.textoPrimario;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={acessibilidadeRotulo ?? titulo}
      accessibilityState={{ disabled: estaInativo, busy: carregando }}
      disabled={estaInativo}
      onPress={aoPressionar}
      style={({ pressed }) => [
        estilos.base,
        estiloFundo,
        pressed && !estaInativo && estilos.pressionado,
        estaInativo && estilos.desabilitado,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={corTexto} size="small" />
      ) : (
        <Text style={[estilos.texto, { color: corTexto }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    borderRadius: bordas.raioPadrao,
    paddingVertical: espacamentos.sm,
    paddingHorizontal: espacamentos.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  fundoPrimario: {
    backgroundColor: cores.accentPrimario,
  },
  fundoDisputa: {
    backgroundColor: cores.accentDisputa,
  },
  fundoSecundario: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
  },
  pressionado: {
    opacity: 0.85,
  },
  desabilitado: {
    opacity: 0.55,
  },
  texto: {
    ...tipografia.botaoAcao,
  },
});
