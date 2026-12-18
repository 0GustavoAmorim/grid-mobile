import React, { useEffect, useState } from 'react';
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
import { validarSenhaForte } from './validadorSenhaForte';

type PropriedadesTelaCadastro = NativeStackScreenProps<ListaParametrosRaiz, 'Cadastro'>;

const VERSAO_TERMO_ATUAL = '1.0';

/**
 * Tela de cadastro de novo piloto com validação em tempo real de senha e aceite do termo.
 */
export function TelaCadastro({ navigation, route }: PropriedadesTelaCadastro): React.JSX.Element {
  const { cadastrar } = useSessaoPiloto();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [apelido, setApelido] = useState('');
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [regiao, setRegiao] = useState('');
  const [aceitouTermo, setAceitouTermo] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  useEffect(() => {
    if (route.params?.termoAceito) {
      setAceitouTermo(true);
    }
  }, [route.params?.termoAceito]);

  const validacaoSenha = validarSenhaForte(senha);

  const itensChecklist = [
    { rotulo: 'Mínimo de 8 caracteres', atendido: validacaoSenha.requisitos.comprimentoMinimo },
    { rotulo: '1 letra maiúscula', atendido: validacaoSenha.requisitos.temMaiuscula },
    { rotulo: '1 letra minúscula', atendido: validacaoSenha.requisitos.temMinuscula },
    { rotulo: '1 número', atendido: validacaoSenha.requisitos.temNumero },
    { rotulo: '1 símbolo (!@#$...)', atendido: validacaoSenha.requisitos.temSimbolo },
  ];

  async function lidarComCadastro(): Promise<void> {
    const emailLimpo = email.trim();
    const apelidoLimpo = apelido.trim();

    if (!emailLimpo || !apelidoLimpo) {
      setMensagemErro('Preencha e-mail e apelido para criar sua conta.');
      return;
    }

    if (!validacaoSenha.valida) {
      setMensagemErro('A senha ainda não atende a todos os requisitos de segurança.');
      return;
    }

    if (!aceitouTermo) {
      setMensagemErro('Leia e aceite o Termo de Segurança v1.0 para continuar.');
      return;
    }

    setCarregando(true);
    setMensagemErro(null);

    try {
      await cadastrar({
        email: emailLimpo,
        senha,
        apelido: apelidoLimpo,
        nomeCompleto: nomeCompleto.trim() || undefined,
        regiao: regiao.trim() || undefined,
        aceitouTermoSeguranca: true,
        versaoTermoSeguranca: VERSAO_TERMO_ATUAL,
      });
    } catch (erro) {
      if (erro instanceof ErroApi) {
        setMensagemErro(erro.detalhe ?? erro.titulo);
      } else {
        setMensagemErro('Não foi possível concluir o cadastro.');
      }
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
            <Text style={estilos.titulo}>NOVO PILOTO</Text>
            <Text style={estilos.subtitulo}>REGISTRO OFICIAL // GRID MOBILE</Text>
          </View>

          <View style={estilos.cartaoHud}>
            <CampoTextoHud
              rotulo="E-MAIL *"
              placeholder="piloto@grid.com.br"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />

            <CampoTextoHud
              rotulo="APELIDO *"
              placeholder="ex: SennaNight"
              autoCapitalize="none"
              value={apelido}
              onChangeText={setApelido}
            />

            <CampoTextoHud
              rotulo="SENHA *"
              placeholder="Crie uma senha forte"
              secureTextEntry
              autoCapitalize="none"
              value={senha}
              onChangeText={setSenha}
            />

            <View style={estilos.checklist}>
              <Text style={estilos.rotuloChecklist}>REQUISITOS DA SENHA</Text>
              {itensChecklist.map((item) => (
                <View key={item.rotulo} style={estilos.linhaChecklist}>
                  <View
                    style={[
                      estilos.indicadorItem,
                      {
                        backgroundColor: item.atendido
                          ? cores.accentPrimario
                          : cores.bordaSutil,
                      },
                    ]}
                  />
                  <Text
                    style={[
                      estilos.textoItem,
                      { color: item.atendido ? cores.textoPrimario : cores.textoSecundario },
                    ]}
                  >
                    {item.rotulo}
                  </Text>
                </View>
              ))}
            </View>

            <CampoTextoHud
              rotulo="NOME COMPLETO (OPCIONAL)"
              placeholder="Seu nome"
              value={nomeCompleto}
              onChangeText={setNomeCompleto}
            />

            <CampoTextoHud
              rotulo="REGIÃO (OPCIONAL)"
              placeholder="ex: São Paulo - SP"
              value={regiao}
              onChangeText={setRegiao}
            />

            <View style={estilos.blocoTermo}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: aceitouTermo }}
                onPress={() => setAceitouTermo((anterior) => !anterior)}
                style={estilos.linhaCheckbox}
              >
                <View
                  style={[
                    estilos.caixaCheckbox,
                    aceitouTermo && estilos.caixaCheckboxAtiva,
                  ]}
                >
                  {aceitouTermo ? <View style={estilos.mioloCheckbox} /> : null}
                </View>
                <Text style={estilos.textoTermo}>
                  Li e aceito o Termo de Segurança v{VERSAO_TERMO_ATUAL}
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate('TermoSeguranca', {
                    origem: 'cadastro',
                    versao: VERSAO_TERMO_ATUAL,
                  })
                }
              >
                <Text style={estilos.linkTermo}>LER TERMO COMPLETO</Text>
              </Pressable>
            </View>

            {mensagemErro ? (
              <View style={estilos.caixaErro}>
                <Text style={estilos.textoErro}>{mensagemErro}</Text>
              </View>
            ) : null}

            <BotaoTatico
              titulo="CADASTRAR PILOTO"
              carregando={carregando}
              aoPressionar={() => void lidarComCadastro()}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('Login');
              }
            }}
            style={estilos.botaoVoltar}
          >
            <Text style={estilos.textoVoltar}>JÁ POSSUI CONTA? VOLTAR AO LOGIN</Text>
          </Pressable>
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
    paddingHorizontal: espacamentos.md,
    paddingVertical: espacamentos.lg,
    gap: espacamentos.md,
  },
  cabecalho: {
    gap: espacamentos.xxs,
  },
  titulo: {
    ...tipografia.tituloHud,
    fontSize: 26,
    color: cores.textoPrimario,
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
  checklist: {
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: espacamentos.xs,
  },
  rotuloChecklist: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  linhaChecklist: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacamentos.xs,
  },
  indicadorItem: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  textoItem: {
    ...tipografia.corpo,
    fontSize: 13,
  },
  blocoTermo: {
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.sm,
    gap: espacamentos.xs,
  },
  linhaCheckbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacamentos.sm,
  },
  caixaCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caixaCheckboxAtiva: {
    borderColor: cores.accentPrimario,
  },
  mioloCheckbox: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: cores.accentPrimario,
  },
  textoTermo: {
    ...tipografia.corpo,
    color: cores.textoPrimario,
    flex: 1,
  },
  linkTermo: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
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
  botaoVoltar: {
    alignItems: 'center',
    paddingVertical: espacamentos.xs,
  },
  textoVoltar: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
});
