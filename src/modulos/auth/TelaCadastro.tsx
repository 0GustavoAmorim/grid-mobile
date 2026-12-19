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

const REQUISITOS_SENHA = [
  { chave: 'comprimentoMinimo' as const, rotuloPendente: 'mínimo de 8 caracteres' },
  { chave: 'temMaiuscula' as const, rotuloPendente: '1 maiúscula' },
  { chave: 'temMinuscula' as const, rotuloPendente: '1 minúscula' },
  { chave: 'temNumero' as const, rotuloPendente: '1 número' },
  { chave: 'temSimbolo' as const, rotuloPendente: '1 símbolo' },
];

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
  const [mostrarOpcionais, setMostrarOpcionais] = useState(false);
  const [aceitouTermo, setAceitouTermo] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  useEffect(() => {
    if (route.params?.termoAceito) {
      setAceitouTermo(true);
    }
  }, [route.params?.termoAceito]);

  const validacaoSenha = validarSenhaForte(senha);
  const requisitosAtendidos = REQUISITOS_SENHA.filter(
    (item) => validacaoSenha.requisitos[item.chave],
  ).length;
  const proximoRequisitoPendente = REQUISITOS_SENHA.find(
    (item) => !validacaoSenha.requisitos[item.chave],
  );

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
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Login');
                }
              }}
              style={estilos.botaoVoltarTopo}
            >
              <Text style={estilos.textoVoltarTopo}>← VOLTAR</Text>
            </Pressable>
            <Text style={estilos.titulo}>NOVO PILOTO</Text>
          </View>

          <View style={estilos.formulario}>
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
              rotulo="APELIDO"
              placeholder="ex: SennaNight"
              autoCapitalize="none"
              value={apelido}
              onChangeText={setApelido}
            />

            <View style={estilos.grupoSenha}>
              <CampoTextoHud
                rotulo="SENHA"
                placeholder="Crie uma senha forte"
                secureTextEntry
                autoCapitalize="none"
                value={senha}
                onChangeText={setSenha}
              />

              {senha.length > 0 ? (
                <View style={estilos.blocoForcaSenha}>
                  <View style={estilos.barraSegmentada}>
                    {REQUISITOS_SENHA.map((item, indice) => (
                      <View
                        key={item.chave}
                        style={[
                          estilos.segmentoForca,
                          {
                            backgroundColor:
                              indice < requisitosAtendidos
                                ? cores.accentPrimario
                                : cores.bordaSutil,
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text
                    style={[
                      estilos.textoForcaSenha,
                      {
                        color: validacaoSenha.valida
                          ? cores.accentPrimario
                          : cores.textoSecundario,
                      },
                    ]}
                  >
                    {validacaoSenha.valida
                      ? 'SENHA FORTE'
                      : `Falta: ${proximoRequisitoPendente?.rotuloPendente ?? ''}`}
                  </Text>
                </View>
              ) : null}
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => setMostrarOpcionais((anterior) => !anterior)}
              style={estilos.botaoToggleOpcionais}
            >
              <Text style={estilos.textoToggleOpcionais}>
                {mostrarOpcionais
                  ? '− OCULTAR OPCIONAIS'
                  : '+ ADICIONAR NOME E REGIÃO (OPCIONAL)'}
              </Text>
            </Pressable>

            {mostrarOpcionais ? (
              <View style={estilos.grupoOpcionais}>
                <CampoTextoHud
                  rotulo="NOME COMPLETO"
                  placeholder="Seu nome"
                  value={nomeCompleto}
                  onChangeText={setNomeCompleto}
                />

                <CampoTextoHud
                  rotulo="REGIÃO"
                  placeholder="ex: São Paulo - SP"
                  value={regiao}
                  onChangeText={setRegiao}
                />
              </View>
            ) : null}

            <View style={estilos.linhaTermo}>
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
                <Text style={estilos.linkTermo}>LER TERMO</Text>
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
    paddingHorizontal: espacamentos.lg,
    paddingVertical: espacamentos.lg,
    gap: espacamentos.lg,
  },
  cabecalho: {
    gap: espacamentos.sm,
  },
  botaoVoltarTopo: {
    alignSelf: 'flex-start',
    paddingVertical: espacamentos.xxs,
  },
  textoVoltarTopo: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  titulo: {
    ...tipografia.tituloHud,
    fontSize: 26,
    color: cores.textoPrimario,
  },
  formulario: {
    gap: espacamentos.md,
  },
  grupoSenha: {
    gap: espacamentos.xs,
  },
  blocoForcaSenha: {
    gap: espacamentos.xxs,
  },
  barraSegmentada: {
    flexDirection: 'row',
    gap: 4,
  },
  segmentoForca: {
    flex: 1,
    height: 3,
    borderRadius: 2,
  },
  textoForcaSenha: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
  },
  botaoToggleOpcionais: {
    alignSelf: 'flex-start',
    paddingVertical: espacamentos.xxs,
  },
  textoToggleOpcionais: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  grupoOpcionais: {
    gap: espacamentos.md,
  },
  linhaTermo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
    paddingVertical: espacamentos.xs,
  },
  linhaCheckbox: {
    flex: 1,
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
    fontSize: 13,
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
});
