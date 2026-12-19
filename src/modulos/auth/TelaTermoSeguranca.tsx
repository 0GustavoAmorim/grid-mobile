import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { ListaParametrosRaiz } from '@/compartilhado/navegacao/TiposNavegacao';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { useSessaoPiloto } from './useSessaoPiloto';

type PropriedadesTelaTermo = NativeStackScreenProps<ListaParametrosRaiz, 'TermoSeguranca'>;

/**
 * Tela de leitura e aceite do Termo de Segurança v1.0 do GRID Mobile.
 */
export function TelaTermoSeguranca({
  navigation,
  route,
}: PropriedadesTelaTermo): React.JSX.Element {
  const { aceitarTermo, estaAutenticado } = useSessaoPiloto();
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  const origem = route.params?.origem ?? 'sessao';
  const versao = route.params?.versao ?? '1.0';

  function lidarComVoltar(): void {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate(estaAutenticado ? 'PerfilPiloto' : 'Login');
  }

  async function lidarComAceite(): Promise<void> {
    if (origem === 'cadastro' && !estaAutenticado) {
      if (navigation.canGoBack()) {
        navigation.popTo('Cadastro', { termoAceito: true });
      } else {
        navigation.navigate('Cadastro', { termoAceito: true });
      }
      return;
    }

    setCarregando(true);
    setMensagemErro(null);

    try {
      await aceitarTermo(versao);
      lidarComVoltar();
    } catch (erro) {
      if (erro instanceof ErroApi) {
        setMensagemErro(erro.detalhe ?? erro.titulo);
      } else {
        setMensagemErro('Não foi possível registrar o aceite do termo.');
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.titulo}>TERMO DE SEGURANÇA</Text>
        <Text style={estilos.subtitulo}>VERSÃO {versao} // CONDUTA E TELEMETRIA</Text>
      </View>

      <ScrollView style={estilos.cartaoHud} contentContainerStyle={estilos.conteudoTermo}>
        <Text style={estilos.paragrafo}>
          1. O GRID é uma plataforma de telemetria cronometrada e comparação de tempos em
          rotas georreferenciadas. O uso do aplicativo não autoriza o descumprimento das leis
          de trânsito vigentes.
        </Text>
        <Text style={estilos.paragrafo}>
          2. O piloto é integralmente responsável pela condução segura do veículo, respeito
          aos limites da via, condições climáticas e integridade de terceiros.
        </Text>
        <Text style={estilos.paragrafo}>
          3. As tentativas enviadas passam por validação automática anti-trapaça (velocidade,
          continuidade de GPS e raios de largada/chegada). Registros inconsistentes são
          rejeitados automaticamente.
        </Text>
        <Text style={estilos.paragrafo}>
          4. Ao aceitar este termo, você declara estar ciente das regras de conduta e autoriza
          o processamento dos dados de telemetria necessários para o ranking.
        </Text>
      </ScrollView>

      {mensagemErro ? (
        <View style={estilos.caixaErro}>
          <Text style={estilos.textoErro}>{mensagemErro}</Text>
        </View>
      ) : null}

      <View style={estilos.rodape}>
        <BotaoTatico
          titulo={`ACEITAR TERMO v${versao}`}
          carregando={carregando}
          aoPressionar={() => void lidarComAceite()}
        />

        <Pressable
          accessibilityRole="button"
          onPress={lidarComVoltar}
          style={estilos.botaoVoltar}
        >
          <Text style={estilos.textoVoltar}>VOLTAR</Text>
        </Pressable>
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
    gap: espacamentos.md,
  },
  cabecalho: {
    gap: espacamentos.xxs,
  },
  titulo: {
    ...tipografia.tituloHud,
    fontSize: 24,
    color: cores.textoPrimario,
  },
  subtitulo: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  cartaoHud: {
    flex: 1,
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
  },
  conteudoTermo: {
    padding: espacamentos.md,
    gap: espacamentos.md,
  },
  paragrafo: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
  },
  caixaErro: {
    backgroundColor: cores.superficieErroSutil,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPerigo,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
  },
  textoErro: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
  },
  rodape: {
    gap: espacamentos.sm,
  },
  botaoVoltar: {
    alignItems: 'center',
    paddingVertical: espacamentos.xs,
  },
  textoVoltar: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
});
