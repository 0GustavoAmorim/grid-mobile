import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { ErroApi } from '@/compartilhado/http/ErroApi';
import { CoordenadaGeografica } from '@/compartilhado/tipos/CoordenadaGeografica';
import { CoordenadaMapa } from '@/modulos/rotas/CoordenadaMapa';
import { DetalhesRota } from '@/modulos/rotas/DetalhesRota';
import { PosicaoPilotoMapa } from '@/modulos/rotas/PosicaoPilotoMapa';
import {
  calcularDistanciaMetros,
  converterVelocidadeParaKmh,
  estaDentroDaCerca,
  normalizarDirecaoGraus,
} from './calculoGeografico';
import { EstadoDisputa } from './EstadoDisputa';
import { PontoTelemetria } from './PontoTelemetria';
import { servicoTentativas } from './servicoTentativas';
import { TentativaCorrida } from './TentativaCorrida';

interface ResultadoGravadorCorrida {
  estado: EstadoDisputa;
  tempoDecorridoMs: number;
  velocidadeAtualKmh: number;
  distanciaLargadaMetros: number | null;
  distanciaRestanteMetros: number;
  dentroCercaLargada: boolean;
  progresso: number;
  quantidadePontos: number;
  posicaoAtual: PosicaoPilotoMapa | null;
  rastroPercorrido: CoordenadaMapa[];
  tentativaVeredito: TentativaCorrida | null;
  mensagemErro: string | null;
  iniciarDisputaManual: () => void;
  finalizarDisputa: () => Promise<void>;
  abortarDisputa: () => void;
  tentarReenviar: () => Promise<void>;
  reiniciarFluxo: () => Promise<void>;
  solicitarPermissaoNovamente: () => Promise<void>;
}

const INTERVALO_CRONOMETRO_MS = 50;

function construirPonto(
  localizacao: Location.LocationObject,
  sequencia: number,
  ultimoTimestampMs: number,
): { ponto: PontoTelemetria; timestampMs: number } {
  const timestampBruto =
    typeof localizacao.timestamp === 'number' && Number.isFinite(localizacao.timestamp)
      ? localizacao.timestamp
      : Date.now();
  const timestampMs = Math.max(timestampBruto, ultimoTimestampMs);

  const ponto: PontoTelemetria = {
    sequencia,
    longitude: localizacao.coords.longitude,
    latitude: localizacao.coords.latitude,
    velocidadeKmh: converterVelocidadeParaKmh(localizacao.coords.speed),
    direcaoGraus: normalizarDirecaoGraus(localizacao.coords.heading),
    altitudeMetros: localizacao.coords.altitude ?? null,
    precisaoHorizontalMetros: localizacao.coords.accuracy ?? null,
    registradoEm: new Date(timestampMs).toISOString(),
  };

  return { ponto, timestampMs };
}

/**
 * Hook responsável por gerenciar permissões, gravação de GPS em 1Hz e envio da tentativa.
 */
export function useGravadorCorrida(
  rota: DetalhesRota,
  carroId?: string | null,
): ResultadoGravadorCorrida {
  const [estado, setEstado] = useState<EstadoDisputa>('aguardando_permissao');
  const [tempoDecorridoMs, setTempoDecorridoMs] = useState<number>(0);
  const [velocidadeAtualKmh, setVelocidadeAtualKmh] = useState<number>(0);
  const [distanciaLargadaMetros, setDistanciaLargadaMetros] = useState<number | null>(null);
  const [distanciaRestanteMetros, setDistanciaRestanteMetros] = useState<number>(
    rota.distanciaMetros,
  );
  const [dentroCercaLargada, setDentroCercaLargada] = useState<boolean>(false);
  const [progresso, setProgresso] = useState<number>(0);
  const [quantidadePontos, setQuantidadePontos] = useState<number>(0);
  const [posicaoAtual, setPosicaoAtual] = useState<PosicaoPilotoMapa | null>(null);
  const [rastroPercorrido, setRastroPercorrido] = useState<CoordenadaMapa[]>([]);
  const [tentativaVeredito, setTentativaVeredito] = useState<TentativaCorrida | null>(null);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  const estadoRef = useRef<EstadoDisputa>('aguardando_permissao');
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const cronometroRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inicioDisputaMsRef = useRef<number>(0);
  const pontosRef = useRef<PontoTelemetria[]>([]);
  const ultimoTimestampMsRef = useRef<number>(0);
  const ultimaLocalizacaoRef = useRef<Location.LocationObject | null>(null);
  const montadoRef = useRef<boolean>(true);

  const atualizarEstado = useCallback((novoEstado: EstadoDisputa) => {
    estadoRef.current = novoEstado;
    if (montadoRef.current) {
      setEstado(novoEstado);
    }
  }, []);

  const limparCronometro = useCallback(() => {
    if (cronometroRef.current) {
      clearInterval(cronometroRef.current);
      cronometroRef.current = null;
    }
  }, []);

  const limparGps = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
  }, []);

  const limparRecursos = useCallback(() => {
    limparGps();
    limparCronometro();
  }, [limparGps, limparCronometro]);

  const enviarTentativa = useCallback(async () => {
    limparRecursos();

    if (pontosRef.current.length < 2) {
      setMensagemErro('São necessários pelo menos 2 pontos de GPS para validar a tentativa.');
      atualizarEstado('erro');
      return;
    }

    atualizarEstado('enviando');
    setMensagemErro(null);

    try {
      const tentativa = await servicoTentativas.registrarTentativa(rota.id, {
        pontos: [...pontosRef.current],
        carroId: carroId ?? null,
      });

      if (!montadoRef.current) {
        return;
      }

      setTentativaVeredito(tentativa);
      atualizarEstado('veredito');
    } catch (erro) {
      if (!montadoRef.current) {
        return;
      }

      const mensagem =
        erro instanceof ErroApi
          ? erro.detalhe ?? erro.titulo
          : 'Não foi possível enviar os dados da tentativa.';
      setMensagemErro(mensagem);
      atualizarEstado('erro');
    }
  }, [rota.id, carroId, limparRecursos, atualizarEstado]);

  const iniciarCronometroEDisputa = useCallback(() => {
    if (estadoRef.current !== 'aguardando_largada') {
      return;
    }

    pontosRef.current = [];
    ultimoTimestampMsRef.current = 0;
    inicioDisputaMsRef.current = Date.now();
    setTempoDecorridoMs(0);
    setQuantidadePontos(0);
    setProgresso(0);

    if (ultimaLocalizacaoRef.current) {
      const { ponto, timestampMs } = construirPonto(ultimaLocalizacaoRef.current, 1, 0);
      pontosRef.current.push(ponto);
      ultimoTimestampMsRef.current = timestampMs;
      setQuantidadePontos(1);
      setRastroPercorrido([{ latitude: ponto.latitude, longitude: ponto.longitude }]);
    } else {
      setRastroPercorrido([]);
    }

    atualizarEstado('em_disputa');

    limparCronometro();
    cronometroRef.current = setInterval(() => {
      if (montadoRef.current && estadoRef.current === 'em_disputa') {
        setTempoDecorridoMs(Date.now() - inicioDisputaMsRef.current);
      }
    }, INTERVALO_CRONOMETRO_MS);
  }, [atualizarEstado, limparCronometro]);

  const processarLocalizacao = useCallback(
    (localizacao: Location.LocationObject) => {
      ultimaLocalizacaoRef.current = localizacao;

      const posicao: CoordenadaGeografica = {
        latitude: localizacao.coords.latitude,
        longitude: localizacao.coords.longitude,
      };
      const velocidadeKmh = converterVelocidadeParaKmh(localizacao.coords.speed);
      const direcaoGraus = normalizarDirecaoGraus(localizacao.coords.heading);
      setVelocidadeAtualKmh(velocidadeKmh);
      setPosicaoAtual({
        latitude: posicao.latitude,
        longitude: posicao.longitude,
        direcaoGraus,
      });

      const distLargada = calcularDistanciaMetros(posicao, rota.pontoLargada);
      const naLargada = estaDentroDaCerca(
        posicao,
        rota.pontoLargada,
        rota.raioLargadaMetros,
      );
      setDistanciaLargadaMetros(distLargada);
      setDentroCercaLargada(naLargada);

      if (estadoRef.current === 'aguardando_largada') {
        if (naLargada) {
          iniciarCronometroEDisputa();
        }
        return;
      }

      if (estadoRef.current !== 'em_disputa') {
        return;
      }

      const sequencia = pontosRef.current.length + 1;
      const { ponto, timestampMs } = construirPonto(
        localizacao,
        sequencia,
        ultimoTimestampMsRef.current,
      );
      pontosRef.current.push(ponto);
      ultimoTimestampMsRef.current = timestampMs;
      setQuantidadePontos(pontosRef.current.length);
      setRastroPercorrido((anterior) => [
        ...anterior,
        { latitude: ponto.latitude, longitude: ponto.longitude },
      ]);

      const distRestante = calcularDistanciaMetros(posicao, rota.pontoChegada);
      setDistanciaRestanteMetros(distRestante);

      const proporcao = 1 - distRestante / Math.max(rota.distanciaMetros, 1);
      setProgresso(Math.min(1, Math.max(0, proporcao)));

      const naChegada = estaDentroDaCerca(
        posicao,
        rota.pontoChegada,
        rota.raioChegadaMetros,
      );
      if (naChegada && pontosRef.current.length >= 2) {
        void enviarTentativa();
      }
    },
    [rota, iniciarCronometroEDisputa, enviarTentativa],
  );

  const iniciarObservacaoGps = useCallback(async () => {
    limparRecursos();
    setMensagemErro(null);
    setTentativaVeredito(null);
    setTempoDecorridoMs(0);
    setQuantidadePontos(0);
    setProgresso(0);
    setRastroPercorrido([]);
    setDistanciaRestanteMetros(rota.distanciaMetros);
    atualizarEstado('aguardando_permissao');

    try {
      const permissao = await Location.requestForegroundPermissionsAsync();
      if (!montadoRef.current) {
        return;
      }

      if (permissao.status !== 'granted') {
        atualizarEstado('permissao_negada');
        return;
      }

      atualizarEstado('aguardando_largada');

      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000,
          distanceInterval: 0,
        },
        processarLocalizacao,
      );

      if (!montadoRef.current) {
        sub.remove();
        return;
      }

      subscriptionRef.current = sub;
    } catch {
      if (montadoRef.current) {
        setMensagemErro('Não foi possível iniciar o sensor de GPS.');
        atualizarEstado('erro');
      }
    }
  }, [rota.distanciaMetros, limparRecursos, atualizarEstado, processarLocalizacao]);

  useEffect(() => {
    montadoRef.current = true;
    void iniciarObservacaoGps();

    return () => {
      montadoRef.current = false;
      limparRecursos();
    };
  }, [iniciarObservacaoGps, limparRecursos]);

  const finalizarDisputa = useCallback(async () => {
    if (estadoRef.current !== 'em_disputa') {
      return;
    }

    await enviarTentativa();
  }, [enviarTentativa]);

  const abortarDisputa = useCallback(() => {
    limparRecursos();
    pontosRef.current = [];
    setRastroPercorrido([]);
  }, [limparRecursos]);

  return {
    estado,
    tempoDecorridoMs,
    velocidadeAtualKmh,
    distanciaLargadaMetros,
    distanciaRestanteMetros,
    dentroCercaLargada,
    progresso,
    quantidadePontos,
    posicaoAtual,
    rastroPercorrido,
    tentativaVeredito,
    mensagemErro,
    iniciarDisputaManual: iniciarCronometroEDisputa,
    finalizarDisputa,
    abortarDisputa,
    tentarReenviar: enviarTentativa,
    reiniciarFluxo: iniciarObservacaoGps,
    solicitarPermissaoNovamente: iniciarObservacaoGps,
  };
}
