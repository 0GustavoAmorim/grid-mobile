import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { bordas } from '@/compartilhado/tema/bordas';
import { cores } from '@/compartilhado/tema/cores';
import { espacamentos } from '@/compartilhado/tema/espacamentos';
import { tipografia } from '@/compartilhado/tema/tipografia';
import { BadgeClasseCarro } from './BadgeClasseCarro';
import { CarroGaragem } from './CarroGaragem';

interface PropriedadesCartaoCarroGaragem {
  carro: CarroGaragem;
  processando?: boolean;
  aoDefinirPrincipal: (id: string) => void;
  aoEditar: (carro: CarroGaragem) => void;
  aoRemover: (id: string) => void;
}

/**
 * Cartão HUD compacto exibindo especificações e ações de um veículo da garagem.
 */
export function CartaoCarroGaragem({
  carro,
  processando = false,
  aoDefinirPrincipal,
  aoEditar,
  aoRemover,
}: PropriedadesCartaoCarroGaragem): React.JSX.Element {
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false);

  function lidarComRemocao(): void {
    if (!confirmandoRemocao) {
      setConfirmandoRemocao(true);
      return;
    }

    setConfirmandoRemocao(false);
    aoRemover(carro.id);
  }

  return (
    <View style={[estilos.cartao, carro.principal && estilos.cartaoPrincipal]}>
      <View style={estilos.linhaTopo}>
        <View style={estilos.tituloGrupo}>
          <Text style={estilos.nomeCarro} numberOfLines={1}>
            {carro.marca} {carro.modelo}
          </Text>
          <Text style={estilos.subtituloSpecs}>
            {carro.ano} • {carro.tracao} • {carro.preparacao.toUpperCase()}
          </Text>
        </View>

        <View style={estilos.badges}>
          {carro.principal ? (
            <View style={estilos.badgePrincipal}>
              <Text style={estilos.textoBadgePrincipal}>PRINCIPAL</Text>
            </View>
          ) : null}
          <BadgeClasseCarro classe={carro.classe} />
        </View>
      </View>

      <View style={estilos.gradeMetricas}>
        <View style={estilos.metrica}>
          <Text style={estilos.rotulo}>POTÊNCIA</Text>
          <Text style={estilos.valorMetrica}>{carro.potenciaCv} cv</Text>
        </View>

        <View style={estilos.metrica}>
          <Text style={estilos.rotulo}>PESO</Text>
          <Text style={estilos.valorMetrica}>{carro.pesoKg} kg</Text>
        </View>

        <View style={estilos.metrica}>
          <Text style={estilos.rotulo}>RELAÇÃO</Text>
          <Text style={estilos.valorMetrica}>
            {carro.relacaoPesoPotenciaKgPorCv.toFixed(2).replace('.', ',')} kg/cv
          </Text>
        </View>
      </View>

      <View style={estilos.acoes}>
        {!carro.principal ? (
          <Pressable
            accessibilityRole="button"
            disabled={processando}
            onPress={() => aoDefinirPrincipal(carro.id)}
            style={estilos.botaoAcao}
          >
            <Text style={estilos.textoAcaoPrimaria}>DEFINIR PRINCIPAL</Text>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          disabled={processando}
          onPress={() => aoEditar(carro)}
          style={estilos.botaoAcao}
        >
          <Text style={estilos.textoAcaoSecundaria}>EDITAR</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={processando}
          onPress={lidarComRemocao}
          style={[
            estilos.botaoAcao,
            confirmandoRemocao && estilos.botaoConfirmarRemocao,
          ]}
        >
          <Text style={estilos.textoAcaoPerigo}>
            {confirmandoRemocao ? 'CONFIRMAR' : 'REMOVER'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.superficieCard,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPadrao,
    padding: espacamentos.md,
    gap: espacamentos.sm,
  },
  cartaoPrincipal: {
    borderColor: cores.accentPrimario,
  },
  linhaTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: espacamentos.sm,
  },
  tituloGrupo: {
    flex: 1,
    gap: 2,
  },
  nomeCarro: {
    ...tipografia.subtituloHud,
    fontSize: 15,
    color: cores.textoPrimario,
  },
  subtituloSpecs: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.textoSecundario,
  },
  badges: {
    alignItems: 'flex-end',
    gap: espacamentos.xxs,
  },
  badgePrincipal: {
    borderWidth: bordas.larguraFina,
    borderColor: cores.accentPrimario,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.xs,
    paddingVertical: 2,
  },
  textoBadgePrincipal: {
    ...tipografia.rotuloPequeno,
    fontSize: 9,
    color: cores.accentPrimario,
  },
  gradeMetricas: {
    flexDirection: 'row',
    gap: espacamentos.xs,
  },
  metrica: {
    flex: 1,
    backgroundColor: cores.superficieVidro,
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    padding: espacamentos.xs,
    gap: 2,
  },
  rotulo: {
    ...tipografia.rotuloPequeno,
    fontSize: 9,
    color: cores.textoSecundario,
  },
  valorMetrica: {
    ...tipografia.corpo,
    fontSize: 13,
    fontWeight: '700',
    color: cores.textoPrimario,
    fontVariant: ['tabular-nums'],
  },
  acoes: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: espacamentos.xs,
    flexWrap: 'wrap',
  },
  botaoAcao: {
    borderWidth: bordas.larguraFina,
    borderColor: cores.bordaSutil,
    borderRadius: bordas.raioPequeno,
    paddingHorizontal: espacamentos.sm,
    paddingVertical: espacamentos.xxs + 2,
  },
  botaoConfirmarRemocao: {
    borderColor: cores.accentPerigo,
    backgroundColor: cores.superficieErroSutil,
  },
  textoAcaoPrimaria: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.accentPrimario,
  },
  textoAcaoSecundaria: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.textoPrimario,
  },
  textoAcaoPerigo: {
    ...tipografia.rotuloPequeno,
    fontSize: 10,
    color: cores.accentPerigo,
  },
});
