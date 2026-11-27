export const NIVEIS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const ESTUDANTE = {
  nome: "Lucas Andrade",
  primeiroNome: "Lucas",
  matricula: "1857",
  curso: "Engenharia de Software",
  periodo: 5,
  cr: 7.8,
  idiomas: { Português: "C2", Inglês: "B2", Espanhol: "A2" }
};

export const AULAS = [
  { id: 1, disciplina: "S05 - Interface Homem-máquina", horario: "10:00", local: "P1-S17", provaAlert: false, prova: "12/12", frequencia: "4/25", nota: 9 },
  { id: 2, disciplina: "E01 - Circuitos Elétricos em Corrente Contínua", horario: "13:30", local: "P2-S04", provaAlert: true, prova: "02/12", frequencia: "6/25", nota: 5 },
  { id: 3, disciplina: "M02 - Álgebra e Geometria Analítica", horario: "15:30", local: "P1-S09", provaAlert: true, prova: "04/12", frequencia: "2/25", nota: 7 }
];

const SOFTWARE = "Engenharia de Software";
const COMPUTACAO = "Engenharia de Computação";
const TELECOM = "Engenharia de Telecomunicações";
const ELETRICA = "Engenharia Elétrica";

export const PROGRAMAS_BASE = [
  {
    id: 1,
    universidade: "Politecnico di Torino",
    pais: "Itália",
    cidade: "Turim",
    bandeira: "IT",
    idioma: "Inglês",
    nivelIdiomaMinimo: "B2",
    duracao: "1 semestre",
    cursosAceitos: [SOFTWARE, COMPUTACAO, ELETRICA],
    crMinimo: 7.5,
    periodoMinimo: 5,
    vagas: 2,
    prazoDias: 24,
    beneficio: "Isenção de mensalidade e auxílio-moradia parcial",
    descricao: "Semestre em uma das maiores escolas de engenharia da Europa, com disciplinas de software, sistemas embarcados e inteligência artificial ministradas em inglês.",
    cores: ["#0b5ed7", "#1b998b"]
  },
  {
    id: 2,
    universidade: "Universidade do Porto",
    pais: "Portugal",
    cidade: "Porto",
    bandeira: "PT",
    idioma: "Português",
    nivelIdiomaMinimo: "B2",
    duracao: "1 semestre",
    cursosAceitos: [SOFTWARE, COMPUTACAO, TELECOM],
    crMinimo: 7,
    periodoMinimo: 4,
    vagas: 4,
    prazoDias: 17,
    beneficio: "Isenção de mensalidade e aproveitamento de créditos",
    descricao: "Mobilidade acadêmica sem barreira de idioma, com aproveitamento das disciplinas cursadas na grade do Inatel.",
    cores: ["#7a1f3d", "#d1495b"]
  },
  {
    id: 3,
    universidade: "Technische Universität München",
    pais: "Alemanha",
    cidade: "Munique",
    bandeira: "DE",
    idioma: "Inglês",
    nivelIdiomaMinimo: "C1",
    duracao: "2 semestres",
    cursosAceitos: [SOFTWARE, COMPUTACAO],
    crMinimo: 8,
    periodoMinimo: 5,
    vagas: 1,
    prazoDias: 31,
    beneficio: "Bolsa integral com auxílio mensal",
    descricao: "Ano acadêmico com foco em pesquisa aplicada, laboratórios de robótica e projetos com a indústria alemã.",
    cores: ["#1f2937", "#4b5563"]
  },
  {
    id: 4,
    universidade: "Universidad Politécnica de Madrid",
    pais: "Espanha",
    cidade: "Madri",
    bandeira: "ES",
    idioma: "Espanhol",
    nivelIdiomaMinimo: "B1",
    duracao: "1 semestre",
    cursosAceitos: [SOFTWARE, COMPUTACAO, TELECOM, ELETRICA],
    crMinimo: 6.5,
    periodoMinimo: 4,
    vagas: 3,
    prazoDias: 12,
    beneficio: "Isenção de mensalidade",
    descricao: "Semestre na capital espanhola com disciplinas de telecomunicações e desenvolvimento de software.",
    cores: ["#b45309", "#dc2626"]
  },
  {
    id: 5,
    universidade: "Université de Lille",
    pais: "França",
    cidade: "Lille",
    bandeira: "FR",
    idioma: "Francês",
    nivelIdiomaMinimo: "B1",
    duracao: "1 semestre",
    cursosAceitos: [COMPUTACAO, TELECOM, ELETRICA],
    crMinimo: 7,
    periodoMinimo: 4,
    vagas: 2,
    prazoDias: 40,
    beneficio: "Isenção de mensalidade e curso de francês",
    descricao: "Intercâmbio com curso intensivo de francês antes do início das aulas.",
    cores: ["#1e3a8a", "#6366f1"]
  },
  {
    id: 6,
    universidade: "Instituto Politécnico de Bragança",
    pais: "Portugal",
    cidade: "Bragança",
    bandeira: "PT",
    idioma: "Português",
    nivelIdiomaMinimo: "B2",
    duracao: "1 semestre",
    cursosAceitos: [SOFTWARE, COMPUTACAO, TELECOM, ELETRICA],
    crMinimo: 6,
    periodoMinimo: 3,
    vagas: 0,
    prazoDias: 9,
    beneficio: "Isenção de mensalidade",
    descricao: "Programa de mobilidade com dupla diplomação para alunos de engenharia.",
    cores: ["#065f46", "#10b981"]
  },
  {
    id: 7,
    universidade: "Aalto University",
    pais: "Finlândia",
    cidade: "Espoo",
    bandeira: "FI",
    idioma: "Inglês",
    nivelIdiomaMinimo: "B2",
    duracao: "1 semestre",
    cursosAceitos: [SOFTWARE, COMPUTACAO],
    crMinimo: 7,
    periodoMinimo: 4,
    vagas: 2,
    prazoDias: -5,
    beneficio: "Isenção de mensalidade",
    descricao: "Semestre com foco em inovação, empreendedorismo e design de software.",
    cores: ["#0e7490", "#38bdf8"]
  },
  {
    id: 8,
    universidade: "University of Waterloo",
    pais: "Canadá",
    cidade: "Waterloo",
    bandeira: "CA",
    idioma: "Inglês",
    nivelIdiomaMinimo: "B2",
    duracao: "1 semestre",
    cursosAceitos: [SOFTWARE, COMPUTACAO],
    crMinimo: 8.5,
    periodoMinimo: 5,
    vagas: 1,
    prazoDias: 45,
    beneficio: "Bolsa parcial e estágio cooperativo",
    descricao: "Semestre acadêmico com possibilidade de estágio cooperativo em empresas de tecnologia.",
    cores: ["#7f1d1d", "#ef4444"]
  }
];

export const AVISOS_BASE = [
  { id: "armario", tipo: "ARMARIO", texto: "Você possui um armário reservado com entrega para hoje.", data: null, lido: false, destino: null },
  { id: "financeiro", tipo: "FINANCEIRO", texto: "Você possui uma pendência no financeiro.", data: null, lido: false, destino: null }
];

export const MAX_CANDIDATURAS_ATIVAS = 2;
export const TAMANHO_MAXIMO_MB = 5;
export const CARTA_MIN = 300;
export const CARTA_MAX = 1500;
