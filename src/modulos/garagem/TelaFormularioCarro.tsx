import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoTatico } from '@/compartilhado/componentes/BotaoTatico';
import { CampoTextoHud } from '@/compartilhado/componentes/CampoTextoHud';
import { OpcaoSeletor } from '@/compartilhado/componentes/OpcaoSeletor';
import { SeletorBuscavelHud } from '@/compartilhado/componentes/SeletorBuscavelHud';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { ListaParametrosRaiz } from '@/compartilhado/navegacao/TiposNavegacao';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { BadgeClasseCarro } from './BadgeClasseCarro';
import { EstagioPreparacao } from './EstagioPreparacao';
import { ResultadoSimulacaoClasse } from './ResultadoSimulacaoClasse';
import { servicoCatalogoVeiculos } from './servicoCatalogoVeiculos';
import { servicoGaragem } from './servicoGaragem';
import { TipoTracao } from './TipoTracao';

type PropriedadesTelaFormularioCarro = NativeStackScreenProps<
  ListaParametrosRaiz,
  'FormularioCarro'
>;

const OPCOES_TRACAO: readonly TipoTracao[] = ['FWD', 'RWD', 'AWD'];
const OPCOES_PREPARACAO: readonly EstagioPreparacao[] = [
  'Original',
  'Stage1',
  'Stage2',
  'Pista',
];

function normalizarComparacao(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Formulário de cadastro e edição de veículo com seletores em cascata e simulador de classe.
 */
export function TelaFormularioCarro({
  navigation,
  route,
}: PropriedadesTelaFormularioCarro): React.JSX.Element {
  const carroEdicao = route.params?.carro;
  const modoEdicao = Boolean(carroEdicao);

  const [marcaSelecionada, setMarcaSelecionada] = useState<OpcaoSeletor | null>(
    carroEdicao ? { codigo: '', rotulo: carroEdicao.marca } : null,
  );
  const [modeloSelecionado, setModeloSelecionado] = useState<OpcaoSeletor | null>(
    carroEdicao ? { codigo: '', rotulo: carroEdicao.modelo } : null,
  );
  const [anoSelecionado, setAnoSelecionado] = useState<OpcaoSeletor | null>(
    carroEdicao
      ? { codigo: String(carroEdicao.ano), rotulo: String(carroEdicao.ano) }
      : null,
  );

  const [opcoesMarcas, setOpcoesMarcas] = useState<OpcaoSeletor[]>([]);
  const [opcoesModelos, setOpcoesModelos] = useState<OpcaoSeletor[]>([]);
  const [opcoesAnos, setOpcoesAnos] = useState<OpcaoSeletor[]>([]);
  const [carregandoMarcas, setCarregandoMarcas] = useState(false);
  const [carregandoModelos, setCarregandoModelos] = useState(false);
  const [carregandoAnos, setCarregandoAnos] = useState(false);

  const [potenciaCv, setPotenciaCv] = useState(
    carroEdicao ? String(carroEdicao.potenciaCv) : '',
  );
  const [pesoKg, setPesoKg] = useState(carroEdicao ? String(carroEdicao.pesoKg) : '');
  const [tracao, setTracao] = useState<TipoTracao>(carroEdicao?.tracao ?? 'FWD');
  const [preparacao, setPreparacao] = useState<EstagioPreparacao>(
    carroEdicao?.preparacao ?? 'Original',
  );

  const [simulacao, setSimulacao] = useState<ResultadoSimulacaoClasse | null>(null);
  const [simulando, setSimulando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  const sequenciaSimulacaoRef = useRef<number>(0);
  const sequenciaModelosRef = useRef<number>(0);
  const sequenciaAnosRef = useRef<number>(0);

  useEffect(() => {
    let ativo = true;
    setCarregandoMarcas(true);

    void servicoCatalogoVeiculos
      .listarMarcas()
      .then(async (marcas) => {
        if (!ativo) {
          return;
        }
        setOpcoesMarcas(marcas);

        if (!carroEdicao) {
          return;
        }

        const marcaAlvo = normalizarComparacao(carroEdicao.marca);
        const marcaEncontrada = marcas.find(
          (item) => normalizarComparacao(item.rotulo) === marcaAlvo,
        );
        if (!marcaEncontrada) {
          return;
        }

        setMarcaSelecionada(marcaEncontrada);
        const modelos = await servicoCatalogoVeiculos.listarModelosPorMarca(
          marcaEncontrada.codigo,
        );
        if (!ativo) {
          return;
        }
        setOpcoesModelos(modelos);

        const modeloAlvo = normalizarComparacao(carroEdicao.modelo);
        const modeloEncontrado = modelos.find(
          (item) => normalizarComparacao(item.rotulo) === modeloAlvo,
        );
        if (!modeloEncontrado) {
          return;
        }

        setModeloSelecionado(modeloEncontrado);
        const anos = await servicoCatalogoVeiculos.listarAnosPorModelo(
          marcaEncontrada.codigo,
          modeloEncontrado.codigo,
        );
        if (ativo) {
          setOpcoesAnos(anos);
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregandoMarcas(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [carroEdicao]);

  useEffect(() => {
    const potenciaNumero = Number(potenciaCv.replace(',', '.'));
    const pesoNumero = Number(pesoKg.replace(',', '.'));

    if (
      !Number.isFinite(potenciaNumero) ||
      !Number.isFinite(pesoNumero) ||
      potenciaNumero <= 0 ||
      pesoNumero <= 0
    ) {
      setSimulacao(null);
      setSimulando(false);
      return;
    }

    const sequenciaAtual = ++sequenciaSimulacaoRef.current;
    setSimulando(true);

    const temporizador = setTimeout(() => {
      void servicoGaragem
        .simularClasse({
          potenciaCv: Math.round(potenciaNumero),
          pesoKg: Math.round(pesoNumero),
        })
        .then((resultado) => {
          if (sequenciaAtual === sequenciaSimulacaoRef.current) {
            setSimulacao(resultado);
          }
        })
        .catch(() => {
          if (sequenciaAtual === sequenciaSimulacaoRef.current) {
            setSimulacao(null);
          }
        })
        .finally(() => {
          if (sequenciaAtual === sequenciaSimulacaoRef.current) {
            setSimulando(false);
          }
        });
    }, 400);

    return () => {
      clearTimeout(temporizador);
    };
  }, [potenciaCv, pesoKg]);

  function lidarComSelecaoMarca(marca: OpcaoSeletor): void {
    setMarcaSelecionada(marca);
    setModeloSelecionado(null);
    setAnoSelecionado(null);
    setOpcoesModelos([]);
    setOpcoesAnos([]);
    sequenciaAnosRef.current += 1;

    const sequencia = ++sequenciaModelosRef.current;
    setCarregandoModelos(true);

    void servicoCatalogoVeiculos
      .listarModelosPorMarca(marca.codigo)
      .then((modelos) => {
        if (sequencia === sequenciaModelosRef.current) {
          setOpcoesModelos(modelos);
        }
      })
      .finally(() => {
        if (sequencia === sequenciaModelosRef.current) {
          setCarregandoModelos(false);
        }
      });
  }

  function lidarComSelecaoModelo(modelo: OpcaoSeletor): void {
    if (!marcaSelecionada) {
      return;
    }

    setModeloSelecionado(modelo);
    setAnoSelecionado(null);
    setOpcoesAnos([]);

    const sequencia = ++sequenciaAnosRef.current;
    setCarregandoAnos(true);

    void servicoCatalogoVeiculos
      .listarAnosPorModelo(marcaSelecionada.codigo, modelo.codigo)
      .then((anos) => {
        if (sequencia === sequenciaAnosRef.current) {
          setOpcoesAnos(anos);
        }
      })
      .finally(() => {
        if (sequencia === sequenciaAnosRef.current) {
          setCarregandoAnos(false);
        }
      });
  }

  function lidarComVoltar(): void {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('Garagem');
  }

  async function lidarComSalvar(): Promise<void> {
    const marcaLimpa = marcaSelecionada?.rotulo.trim() ?? '';
    const modeloLimpo = modeloSelecionado?.rotulo.trim() ?? '';
    const anoNumero = Number(anoSelecionado?.rotulo ?? '');
    const potenciaNumero = Number(potenciaCv.replace(',', '.'));
    const pesoNumero = Number(pesoKg.replace(',', '.'));

    if (!marcaLimpa || !modeloLimpo) {
      setMensagemErro('Selecione a marca e o modelo do veículo.');
      return;
    }

    if (!Number.isInteger(anoNumero) || anoNumero < 1950 || anoNumero > 2100) {
      setMensagemErro('Selecione o ano do veículo.');
      return;
    }

    if (!Number.isFinite(potenciaNumero) || potenciaNumero <= 0) {
      setMensagemErro('Informe uma potência em CV válida.');
      return;
    }

    if (!Number.isFinite(pesoNumero) || pesoNumero <= 0) {
      setMensagemErro('Informe um peso em KG válido.');
      return;
    }

    setSalvando(true);
    setMensagemErro(null);

    try {
      if (carroEdicao) {
        await servicoGaragem.atualizarCarro(carroEdicao.id, {
          marca: marcaLimpa,
          modelo: modeloLimpo,
          ano: anoNumero,
          tracao,
          potenciaCv: Math.round(potenciaNumero),
          pesoKg: Math.round(pesoNumero),
          preparacao,
          urlFoto: carroEdicao.urlFoto,
        });
      } else {
        await servicoGaragem.cadastrarCarro({
          marca: marcaLimpa,
          modelo: modeloLimpo,
          ano: anoNumero,
          tracao,
          potenciaCv: Math.round(potenciaNumero),
          pesoKg: Math.round(pesoNumero),
          preparacao,
        });
      }

      lidarComVoltar();
    } catch (erro) {
      if (erro instanceof ErroApi) {
        setMensagemErro(erro.detalhe ?? erro.titulo);
      } else {
        setMensagemErro('Não foi possível salvar os dados do veículo.');
      }
    } finally {
      setSalvando(false);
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
              onPress={lidarComVoltar}
              style={estilos.botaoVoltar}
            >
              <Text style={estilos.textoVoltar}>← VOLTAR</Text>
            </Pressable>

            <Text style={estilos.titulo}>
              {modoEdicao ? 'EDITAR CARRO' : 'NOVO CARRO'}
            </Text>
            <Text style={estilos.subtitulo}>
              ESPECIFICAÇÕES & SIMULADOR DE CLASSE
            </Text>
          </View>

          <SeletorBuscavelHud
            rotulo="MARCA"
            placeholder="Selecione a marca"
            valorSelecionado={marcaSelecionada?.rotulo ?? null}
            opcoes={opcoesMarcas}
            carregando={carregandoMarcas}
            aoSelecionar={lidarComSelecaoMarca}
          />

          <SeletorBuscavelHud
            rotulo="MODELO"
            placeholder={
              marcaSelecionada ? 'Selecione o modelo' : 'Selecione a marca primeiro'
            }
            valorSelecionado={modeloSelecionado?.rotulo ?? null}
            opcoes={opcoesModelos}
            desabilitado={!marcaSelecionada}
            carregando={carregandoModelos}
            aoSelecionar={lidarComSelecaoModelo}
          />

          <View style={estilos.linhaCampos}>
            <View style={estilos.campoMetade}>
              <SeletorBuscavelHud
                rotulo="ANO"
                placeholder={
                  modeloSelecionado ? 'Selecione o ano' : 'Selecione o modelo primeiro'
                }
                valorSelecionado={anoSelecionado?.rotulo ?? null}
                opcoes={opcoesAnos}
                desabilitado={!modeloSelecionado}
                carregando={carregandoAnos}
                aoSelecionar={setAnoSelecionado}
              />
            </View>

            <View style={estilos.campoMetade}>
              <CampoTextoHud
                rotulo="POTÊNCIA (CV)"
                placeholder="206"
                keyboardType="numeric"
                value={potenciaCv}
                onChangeText={setPotenciaCv}
              />
            </View>
          </View>

          <CampoTextoHud
            rotulo="PESO (KG)"
            placeholder="1320"
            keyboardType="numeric"
            value={pesoKg}
            onChangeText={setPesoKg}
          />

          <View style={estilos.blocoSeletor}>
            <Text style={estilos.rotuloSeletor}>TRAÇÃO</Text>
            <View style={estilos.linhaChips}>
              {OPCOES_TRACAO.map((opcao) => {
                const ativo = tracao === opcao;
                return (
                  <Pressable
                    key={opcao}
                    accessibilityRole="button"
                    accessibilityState={{ selected: ativo }}
                    onPress={() => setTracao(opcao)}
                    style={[estilos.chip, ativo && estilos.chipAtivo]}
                  >
                    <Text style={[estilos.textoChip, ativo && estilos.textoChipAtivo]}>
                      {opcao}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={estilos.blocoSeletor}>
            <Text style={estilos.rotuloSeletor}>PREPARAÇÃO</Text>
            <View style={estilos.linhaChips}>
              {OPCOES_PREPARACAO.map((opcao) => {
                const ativo = preparacao === opcao;
                return (
                  <Pressable
                    key={opcao}
                    accessibilityRole="button"
                    accessibilityState={{ selected: ativo }}
                    onPress={() => setPreparacao(opcao)}
                    style={[estilos.chip, ativo && estilos.chipAtivo]}
                  >
                    <Text style={[estilos.textoChip, ativo && estilos.textoChipAtivo]}>
                      {opcao.toUpperCase()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {simulando || simulacao ? (
            <View style={estilos.painelSimulador}>
              <View style={estilos.topoSimulador}>
                <Text style={estilos.rotuloSeletor}>SIMULAÇÃO DE CLASSE</Text>
                {simulando ? (
                  <ActivityIndicator color={cores.accentPrimario} size="small" />
                ) : simulacao ? (
                  <BadgeClasseCarro classe={simulacao.classe} />
                ) : null}
              </View>

              {simulacao ? (
                <>
                  <View style={estilos.metricasSimulador}>
                    <Text style={estilos.valorSimulador}>
                      {simulacao.relacaoPesoPotenciaKgPorCv.toFixed(2).replace('.', ',')} kg/cv
                    </Text>
                    <Text style={estilos.valorSimulador}>
                      {simulacao.relacaoPotenciaPesoCvPorTon.toFixed(1).replace('.', ',')} cv/ton
                    </Text>
                  </View>
                  <Text style={estilos.descricaoFaixa}>{simulacao.descricaoFaixa}</Text>
                </>
              ) : null}
            </View>
          ) : null}

          {mensagemErro ? (
            <View style={estilos.caixaErro}>
              <Text style={estilos.textoErro}>{mensagemErro}</Text>
            </View>
          ) : null}

          <BotaoTatico
            titulo={modoEdicao ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR CARRO'}
            carregando={salvando}
            aoPressionar={() => void lidarComSalvar()}
          />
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
  botaoVoltar: {
    alignSelf: 'flex-start',
    paddingVertical: espacamentos.xxs,
    marginBottom: espacamentos.xs,
  },
  textoVoltar: {
    ...tipografia.rotuloPequeno,
    color: cores.accentPrimario,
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
  linhaCampos: {
    flexDirection: 'row',
    gap: espacamentos.sm,
  },
  campoMetade: {
    flex: 1,
  },
  blocoSeletor: {
    gap: espacamentos.xs,
  },
  rotuloSeletor: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  linhaChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacamentos.xs,
  },
  chip: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.xs,
  },
  chipAtivo: {
    borderColor: cores.accentPrimario,
    backgroundColor: cores.superficieSucessoSutil,
  },
  textoChip: {
    ...tipografia.rotuloPequeno,
    color: cores.textoSecundario,
  },
  textoChipAtivo: {
    color: cores.accentPrimario,
  },
  painelSimulador: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPrimario,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.xs,
  },
  topoSimulador: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricasSimulador: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
  },
  valorSimulador: {
    ...tipografia.valorNumericoMedio,
    fontSize: 16,
    color: cores.textoPrimario,
  },
  descricaoFaixa: {
    ...tipografia.corpo,
    fontSize: 13,
    color: cores.textoSecundario,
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
