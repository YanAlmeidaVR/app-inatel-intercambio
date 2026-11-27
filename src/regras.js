import { NIVEIS, MAX_CANDIDATURAS_ATIVAS, TAMANHO_MAXIMO_MB, PROGRAMAS_BASE } from "./data.js";

export const STATUS = {
  ENVIADA: "ENVIADA",
  EM_ANALISE: "EM_ANALISE",
  APROVADA: "APROVADA",
  RECUSADA: "RECUSADA",
  CANCELADA: "CANCELADA"
};

export const STATUS_LABEL = {
  ENVIADA: "Enviada",
  EM_ANALISE: "Em análise",
  APROVADA: "Aprovada",
  RECUSADA: "Recusada",
  CANCELADA: "Cancelada"
};

export function hoje(){
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function somarDias(data, dias){
  const d = new Date(data);
  d.setDate(d.getDate() + dias);
  return d;
}

export function formatarData(data){
  return new Date(data).toLocaleDateString("pt-BR");
}

export function formatarDataHora(data){
  const d = new Date(data);
  return d.toLocaleDateString("pt-BR") + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export function diasAte(data){
  return Math.round((new Date(data) - hoje()) / 86400000);
}

export function estaAtiva(candidatura){
  return candidatura.status === STATUS.ENVIADA || candidatura.status === STATUS.EM_ANALISE || candidatura.status === STATUS.APROVADA;
}

export function montarProgramas(candidaturas){
  const base = hoje();
  return PROGRAMAS_BASE.map(p => {
    const ocupadas = candidaturas.filter(c => c.programaId === p.id && estaAtiva(c)).length;
    return {
      ...p,
      prazoInscricao: somarDias(base, p.prazoDias).toISOString(),
      vagas: Math.max(p.vagas - ocupadas, 0),
      vagasTotais: p.vagas
    };
  });
}

export function estaAberto(programa){
  return diasAte(programa.prazoInscricao) >= 0;
}

export function temVagas(programa){
  return programa.vagas > 0;
}

export function nivelAtende(nivel, minimo){
  if (!nivel){
    return false;
  }
  return NIVEIS.indexOf(nivel) >= NIVEIS.indexOf(minimo);
}

export function verificarElegibilidade(estudante, programa){
  const nivelAluno = estudante.idiomas[programa.idioma];
  const requisitos = [
    {
      id: "curso",
      label: "Curso aceito",
      exigido: programa.cursosAceitos.length + " cursos",
      seu: estudante.curso.replace("Engenharia de ", "Eng. "),
      ok: programa.cursosAceitos.includes(estudante.curso)
    },
    {
      id: "cr",
      label: "CR mínimo",
      exigido: "≥ " + programa.crMinimo.toFixed(1).replace(".", ","),
      seu: estudante.cr.toFixed(1).replace(".", ","),
      ok: estudante.cr >= programa.crMinimo
    },
    {
      id: "periodo",
      label: "Período mínimo",
      exigido: "≥ " + programa.periodoMinimo + "º",
      seu: estudante.periodo + "º",
      ok: estudante.periodo >= programa.periodoMinimo
    },
    {
      id: "idioma",
      label: programa.idioma,
      exigido: "≥ " + programa.nivelIdiomaMinimo,
      seu: nivelAluno || "Sem nível",
      ok: nivelAtende(nivelAluno, programa.nivelIdiomaMinimo)
    }
  ];
  return {
    elegivel: requisitos.every(r => r.ok),
    requisitos,
    pendentes: requisitos.filter(r => !r.ok)
  };
}

export function candidaturaAtivaNoPrograma(candidaturas, programaId){
  return candidaturas.find(c => c.programaId === programaId && estaAtiva(c));
}

export function podeCandidatar(estudante, programa, candidaturas){
  if (candidaturaAtivaNoPrograma(candidaturas, programa.id)){
    return { ok: false, codigo: "JA_CANDIDATOU", motivo: "Você já tem uma candidatura ativa para este programa." };
  }
  if (!estaAberto(programa)){
    return { ok: false, codigo: "ENCERRADO", motivo: "As inscrições para este programa foram encerradas." };
  }
  if (!temVagas(programa)){
    return { ok: false, codigo: "ESGOTADO", motivo: "Todas as vagas deste programa já foram preenchidas." };
  }
  const { elegivel, pendentes } = verificarElegibilidade(estudante, programa);
  if (!elegivel){
    return { ok: false, codigo: "INELEGIVEL", motivo: "Requisito não atendido: " + pendentes.map(p => p.label).join(", ") + "." };
  }
  const ativas = candidaturas.filter(estaAtiva).length;
  if (ativas >= MAX_CANDIDATURAS_ATIVAS){
    return { ok: false, codigo: "LIMITE", motivo: "Você atingiu o limite de " + MAX_CANDIDATURAS_ATIVAS + " candidaturas ativas." };
  }
  return { ok: true, codigo: "OK", motivo: "" };
}

export function situacaoPrograma(estudante, programa, candidaturas){
  if (candidaturaAtivaNoPrograma(candidaturas, programa.id)){
    return { codigo: "JA_CANDIDATOU", label: "Candidatura enviada", tom: "azul" };
  }
  if (!estaAberto(programa)){
    return { codigo: "ENCERRADO", label: "Encerrado", tom: "cinza" };
  }
  if (!temVagas(programa)){
    return { codigo: "ESGOTADO", label: "Vagas esgotadas", tom: "cinza" };
  }
  const { elegivel, pendentes } = verificarElegibilidade(estudante, programa);
  if (!elegivel){
    return { codigo: "INELEGIVEL", label: pendentes.length + (pendentes.length > 1 ? " requisitos pendentes" : " requisito pendente"), tom: "laranja" };
  }
  return { codigo: "ELEGIVEL", label: "Elegível", tom: "verde" };
}

export function filtrarProgramas(programas, filtros, estudante, candidaturas){
  const busca = filtros.busca.trim().toLowerCase();
  return programas
    .filter(p => !busca || (p.universidade + " " + p.pais + " " + p.cidade).toLowerCase().includes(busca))
    .filter(p => !filtros.pais || p.pais === filtros.pais)
    .filter(p => !filtros.idioma || p.idioma === filtros.idioma)
    .filter(p => !filtros.soElegiveis || situacaoPrograma(estudante, p, candidaturas).codigo === "ELEGIVEL")
    .sort((a, b) => ordem(estudante, a, candidaturas) - ordem(estudante, b, candidaturas));
}

function ordem(estudante, programa, candidaturas){
  const pesos = { ELEGIVEL: 0, JA_CANDIDATOU: 1, INELEGIVEL: 2, ESGOTADO: 3, ENCERRADO: 4 };
  return pesos[situacaoPrograma(estudante, programa, candidaturas).codigo];
}

export function validarArquivo(arquivo){
  if (!arquivo){
    return "Selecione um arquivo.";
  }
  const tiposAceitos = ["application/pdf", "image/jpeg", "image/png"];
  const extensaoOk = /\.(pdf|jpe?g|png)$/i.test(arquivo.name);
  if (!tiposAceitos.includes(arquivo.type) && !extensaoOk){
    return "Formato não aceito. Envie PDF, JPG ou PNG.";
  }
  if (arquivo.size > TAMANHO_MAXIMO_MB * 1024 * 1024){
    return "Arquivo maior que " + TAMANHO_MAXIMO_MB + " MB.";
  }
  return null;
}

export function formatarTamanho(bytes){
  if (bytes < 1024 * 1024){
    return Math.max(Math.round(bytes / 1024), 1) + " KB";
  }
  return (bytes / (1024 * 1024)).toFixed(1).replace(".", ",") + " MB";
}

export function gerarProtocolo(){
  const numero = Math.floor(1000 + Math.random() * 9000);
  return "INT-" + new Date().getFullYear() + "-" + numero;
}
