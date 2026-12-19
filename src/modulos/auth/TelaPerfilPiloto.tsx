import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { ListaParametrosRaiz } from '@/compartilhado/navegacao/TiposNavegacao';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { useSessaoPiloto } from './useSessaoPiloto';

type PropriedadesTelaPerfil = NativeStackScreenProps<ListaParametrosRaiz, 'PerfilPiloto'>;

/**
 * Tela de perfil do piloto autenticado com telemetria de ELO e controle de sessão.
 */
export function TelaPerfilPiloto({ navigation }: PropriedadesTelaPerfil): React.JSX.Element {
  const { piloto, sair } = useSessaoPiloto();
  const [saindo, setSaindo] = useState(false);

  async function lidarComSair(): Promise<void> {
    setSaindo(true);
    try {
      await sair();
    } finally {
      setSaindo(false);
    }
  }

  function lidarComVoltarRotas(): void {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('ListaRotas');
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para lista de rotas"
          onPress={lidarComVoltarRotas}
          style={estilos.botaoVoltarRotas}
        >
          <Text style={estilos.textoVoltarRotas}>← ROTAS</Text>
        </Pressable>
        <Text style={estilos.marca}>GRID</Text>
        <Text style={estilos.subtitulo}>PERFIL DO PILOTO // SESSÃO ATIVA</Text>
      </View>

      <View style={estilos.cartaoHud}>
        <View style={estilos.blocoIdentidade}>
          <Text style={estilos.rotulo}>APELIDO</Text>
          <Text style={estilos.apelido}>{piloto?.apelido ?? '---'}</Text>
        </View>

        <View style={estilos.gradeMetricas}>
          <View style={estilos.blocoMetrica}>
            <Text style={estilos.rotulo}>PONTUAÇÃO ELO</Text>
            <Text style={estilos.valorElo}>{piloto?.pontuacaoElo ?? 0}</Text>
          </View>

          <View style={estilos.blocoMetrica}>
            <Text style={estilos.rotulo}>REGIÃO</Text>
            <Text style={estilos.valorTexto} numberOfLines={1}>
              {piloto?.regiao || 'Não informada'}
            </Text>
          </View>
        </View>

        <View
          style={[
            estilos.blocoTermo,
            piloto?.aceitouTermoSeguranca ? estilos.termoAceito : estilos.termoPendente,
          ]}
        >
          <Text style={estilos.rotulo}>TERMO DE SEGURANÇA</Text>
          <Text style={estilos.textoTermoStatus}>
            {piloto?.aceitouTermoSeguranca
              ? `Aceito (v${piloto.versaoTermoSeguranca ?? '1.0'})`
              : 'Pendente de aceite'}
          </Text>

          {!piloto?.aceitouTermoSeguranca ? (
            <BotaoTatico
              titulo="ACEITAR TERMO AGORA"
              aoPressionar={() =>
                navigation.navigate('TermoSeguranca', {
                  origem: 'sessao',
                  versao: '1.0',
                })
              }
            />
          ) : null}
        </View>
      </View>

      <View style={estilos.acoesRodape}>
        <BotaoTatico
          titulo="DIAGNÓSTICO DE API (/HEALTH)"
          variante="secundario"
          aoPressionar={() => navigation.navigate('DiagnosticoSaude')}
        />

        <BotaoTatico
          titulo="SAIR"
          variante="disputa"
          carregando={saindo}
          aoPressionar={() => void lidarComSair()}
        />
      </View>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundoBase,
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.lg,
    justifyContent: 'space-between',
  },
  cabecalho: {
    gap: espacamentos.xxs,
  },
  botaoVoltarRotas: {
    alignSelf: 'flex-start',
    paddingVertical: espacamentos.xxs,
    marginBottom: espacamentos.xs,
  },
  textoVoltarRotas: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
  },
  marca: {
    ...tipografia.tituloHud,
    fontSize: 30,
    color: cores.textoPrimario,
    letterSpacing: 3,
  },
  subtitulo: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  cartaoHud: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.md,
  },
  blocoIdentidade: {
    gap: espacamentos.xxs,
  },
  rotulo: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  apelido: {
    ...tipografia.tituloHud,
    fontSize: 24,
    color: cores.textoPrimario,
  },
  gradeMetricas: {
    flexDirection: 'row',
    gap: espacamentos.md,
  },
  blocoMetrica: {
    flex: 1,
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: espacamentos.xxs,
  },
  valorElo: {
    ...tipografia.valorNumerico,
    color: cores.accentPrimario,
  },
  valorTexto: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
    fontWeight: '700',
  },
  blocoTermo: {
    borderWidth: bordas.larguraFina,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: espacamentos.sm,
  },
  termoAceito: {
    borderColor: cores.accentPrimario,
    backgroundColor: cores.superficieSucessoSutil,
  },
  termoPendente: {
    borderColor: cores.accentAlerta,
    backgroundColor: cores.superficieVidro,
  },
  textoTermoStatus: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
    fontWeight: '600',
  },
  acoesRodape: {
    gap: espacamentos.sm,
  },
});
