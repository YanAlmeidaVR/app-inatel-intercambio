import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { AVISOS_BASE, ESTUDANTE } from "./data.js";
import { STATUS, STATUS_LABEL, montarProgramas } from "./regras.js";

const CHAVE = "app-inatel-intercambio-v1";

function estadoInicial(){
  return { candidaturas: [], favoritos: [], avisos: AVISOS_BASE.map(a => ({ ...a })) };
}

function carregar(){
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto){
      const salvo = JSON.parse(bruto);
      if (salvo && Array.isArray(salvo.candidaturas) && Array.isArray(salvo.avisos)){
        return { favoritos: [], ...salvo };
      }
    }
  } catch (e){
    return estadoInicial();
  }
  return estadoInicial();
}

function avisoDeStatus(candidatura, universidade, status){
  const textos = {
    ENVIADA: "Sua candidatura para " + universidade + " foi enviada.",
    EM_ANALISE: "Sua candidatura para " + universidade + " está em análise.",
    APROVADA: "Parabéns! Sua candidatura para " + universidade + " foi aprovada.",
    RECUSADA: "Sua candidatura para " + universidade + " não foi aprovada.",
    CANCELADA: "Sua candidatura para " + universidade + " foi cancelada."
  };
  return {
    id: "cand-" + candidatura.id + "-" + status,
    tipo: "INTERCAMBIO",
    texto: textos[status],
    data: new Date().toISOString(),
    lido: false,
    destino: "/candidaturas"
  };
}

function reducer(estado, acao){
  switch (acao.tipo){
    case "REGISTRAR_CANDIDATURA": {
      const aviso = avisoDeStatus(acao.candidatura, acao.universidade, STATUS.ENVIADA);
      return {
        ...estado,
        candidaturas: [acao.candidatura, ...estado.candidaturas],
        avisos: [aviso, ...estado.avisos]
      };
    }
    case "ATUALIZAR_STATUS": {
      const candidaturas = estado.candidaturas.map(c => {
        if (c.id !== acao.id){
          return c;
        }
        return { ...c, status: acao.status, historicoStatus: [...c.historicoStatus, { status: acao.status, data: new Date().toISOString() }] };
      });
      const alvo = candidaturas.find(c => c.id === acao.id);
      const aviso = avisoDeStatus(alvo, acao.universidade, acao.status);
      const avisos = [aviso, ...estado.avisos.filter(a => !a.id.startsWith("cand-" + acao.id + "-"))];
      return { ...estado, candidaturas, avisos };
    }
    case "FAVORITAR": {
      const favoritos = estado.favoritos.includes(acao.programaId)
        ? estado.favoritos.filter(id => id !== acao.programaId)
        : [...estado.favoritos, acao.programaId];
      return { ...estado, favoritos };
    }
    case "LER_AVISO":
      return { ...estado, avisos: estado.avisos.map(a => a.id === acao.id ? { ...a, lido: true } : a) };
    case "RESET":
      return estadoInicial();
    default:
      return estado;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }){
  const [estado, dispatch] = useReducer(reducer, undefined, carregar);
  const [toast, setToast] = useState(null);
  const timerToast = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(estado));
    } catch (e){
      return;
    }
  }, [estado]);

  const mostrarToast = useCallback((texto, tom = "info") => {
    clearTimeout(timerToast.current);
    setToast({ texto, tom, id: Date.now() });
    timerToast.current = setTimeout(() => setToast(null), 3600);
  }, []);

  const programas = useMemo(() => montarProgramas(estado.candidaturas), [estado.candidaturas]);

  const buscarPrograma = useCallback(id => programas.find(p => p.id === Number(id)), [programas]);

  const atualizarStatus = useCallback((id, status) => {
    const candidatura = estado.candidaturas.find(c => c.id === id);
    if (!candidatura){
      return;
    }
    const programa = programas.find(p => p.id === candidatura.programaId);
    dispatch({ tipo: "ATUALIZAR_STATUS", id, status, universidade: programa.universidade });
    return programa;
  }, [estado.candidaturas, programas]);

  useEffect(() => {
    const intervalo = setInterval(() => {
      const pendente = estado.candidaturas.find(c => c.status === STATUS.ENVIADA && Date.now() - new Date(c.dataEnvio).getTime() > 8000);
      if (pendente){
        const programa = atualizarStatus(pendente.id, STATUS.EM_ANALISE);
        if (programa){
          mostrarToast("Candidatura para " + programa.universidade + ": " + STATUS_LABEL.EM_ANALISE.toLowerCase(), "info");
        }
      }
    }, 1000);
    return () => clearInterval(intervalo);
  }, [estado.candidaturas, atualizarStatus, mostrarToast]);

  const valor = {
    estudante: ESTUDANTE,
    estado,
    dispatch,
    programas,
    buscarPrograma,
    atualizarStatus,
    toast,
    mostrarToast
  };

  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>;
}

export function useApp(){
  return useContext(AppContext);
}

export function useRota(){
  const ler = () => window.location.hash.replace(/^#/, "") || "/";
  const [rota, setRota] = useState(ler);
  useEffect(() => {
    const aoMudar = () => {
      setRota(ler());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);
  return rota;
}

export function navegar(caminho, substituir = false){
  if (substituir){
    window.location.replace("#" + caminho);
  } else {
    window.location.hash = caminho;
  }
}
