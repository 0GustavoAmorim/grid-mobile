import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { CampoTextoHud } from '@/compartilhado/componentes/CampoTextoHud';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { ListaParametrosRaiz } from '@/compartilhado/navegacao/TiposNavegacao';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { useSessaoPiloto } from './useSessaoPiloto';

type PropriedadesTelaLogin = NativeStackScreenProps<ListaParametrosRaiz, 'Login'>;

function formatarErroLogin(erro: unknown): { codigo: string; mensagem: string } {
  if (erro instanceof ErroApi) {
    if (erro.codigoErro === 'AUTH.CONTA_BLOQUEADA') {
      return {
        codigo: 'AUTH.CONTA_BLOQUEADA',
        mensagem:
          erro.detalhe ??
          'Conta bloqueada por 15 minutos após múltiplas tentativas inválidas.',
      };
    }

    if (erro.statusHttp === 429) {
      return {
        codigo: 'HTTP_429',
        mensagem:
          erro.detalhe ??
          'Limite de tentativas atingido. Aguarde um minuto antes de tentar novamente.',
      };
    }

    return {
      codigo: erro.codigoErro,
      mensagem: erro.detalhe ?? erro.titulo,
    };
  }

  return {
    codigo: 'ERRO_INESPERADO',
    mensagem: 'Não foi possível realizar o login. Tente novamente.',
  };
}

/**
 * Tela de autenticação do piloto por e-mail e senha.
 */
export function TelaLogin({ navigation }: PropriedadesTelaLogin): React.JSX.Element {
  const { entrar } = useSessaoPiloto();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erroLogin, setErroLogin] = useState<{ codigo: string; mensagem: string } | null>(null);

  async function lidarComLogin(): Promise<void> {
    const emailLimpo = email.trim();
    if (!emailLimpo || !senha) {
      setErroLogin({
        codigo: 'VALIDACAO',
        mensagem: 'Informe seu e-mail e sua senha para entrar.',
      });
      return;
    }

    setCarregando(true);
    setErroLogin(null);

    try {
      await entrar({ email: emailLimpo, senha });
    } catch (erro) {
      setErroLogin(formatarErroLogin(erro));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={estilos.flexivel}
      >
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          keyboardShouldPersistTaps="handled"
        >
          <View style={estilos.cabecalho}>
            <Text style={estilos.marca}>GRID</Text>
            <Text style={estilos.subtitulo}>ACESSO DE PILOTO // TELEMETRIA & RANKING</Text>
          </View>

          <View style={estilos.cartaoHud}>
            <CampoTextoHud
              rotulo="E-MAIL"
              placeholder="piloto@grid.com.br"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />

            <CampoTextoHud
              rotulo="SENHA"
              placeholder="••••••••"
              secureTextEntry
              autoCapitalize="none"
              value={senha}
              onChangeText={setSenha}
            />

            {erroLogin ? (
              <View style={estilos.caixaErro}>
                <Text style={estilos.rotuloErro}>CÓDIGO: {erroLogin.codigo}</Text>
                <Text style={estilos.textoErro}>{erroLogin.mensagem}</Text>
              </View>
            ) : null}

            <BotaoTatico
              titulo="ENTRAR NO GRID"
              carregando={carregando}
              aoPressionar={() => void lidarComLogin()}
            />
          </View>

          <View style={estilos.acoesSecundarias}>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Cadastro')}
              style={estilos.linkContainer}
            >
              <Text style={estilos.textoLinkSecundario}>
                AINDA NÃO TEM CONTA? <Text style={estilos.textoLinkDestaque}>CRIAR PILOTO</Text>
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('DiagnosticoSaude')}
              style={estilos.atalhoDiagnostico}
            >
              <Text style={estilos.textoDiagnostico}>DIAGNÓSTICO DE API (/HEALTH)</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundoBase,
  },
  flexivel: {
    flex: 1,
  },
  conteudo: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.lg,
    gap: espacamentos.lg,
  },
  cabecalho: {
    gap: espacamentos.xxs,
  },
  marca: {
    ...tipografia.tituloHud,
    fontSize: 34,
    color: cores.textoPrimario,
    letterSpacing: 3.5,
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
  caixaErro: {
    backgroundColor: cores.superficieErroSutil,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPerigo,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: espacamentos.xxs,
  },
  rotuloErro: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPerigo,
  },
  textoErro: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
  },
  acoesSecundarias: {
    alignItems: 'center',
    gap: espacamentos.md,
  },
  linkContainer: {
    paddingVertical: espacamentos.xs,
  },
  textoLinkSecundario: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  textoLinkDestaque: {
    color: cores.accentPrimario,
  },
  atalhoDiagnostico: {
    paddingVertical: espacamentos.xs,
  },
  textoDiagnostico: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
    opacity: 0.75,
  },
});
