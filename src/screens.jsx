import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell, Mail, Plane, Search, MapPin, CalendarDays, Users, Clock, Languages, Check, X, AlertTriangle,
  FileText, Upload, Trash2, CheckCircle2, ChevronRight, Globe, GraduationCap, Award, Loader2, ClipboardList,
  SlidersHorizontal, Sparkles, RotateCcw, Info
} from "lucide-react";
import { useApp, navegar } from "./store.jsx";
import { AULAS, CARTA_MIN, CARTA_MAX, TAMANHO_MAXIMO_MB, MAX_CANDIDATURAS_ATIVAS } from "./data.js";
import {
  STATUS, STATUS_LABEL, situacaoPrograma, verificarElegibilidade, podeCandidatar, filtrarProgramas,
  validarArquivo, formatarTamanho, gerarProtocolo, formatarData, formatarDataHora, diasAte, estaAtiva, somarDias
} from "./regras.js";
import { Capa, Pill, BotaoFavorito, TopoPrincipal, TopoVoltar, Gaveta, Modal, Vazio, Flag } from "./components.jsx";

function corNota(nota){
  if (nota < 6){
    return "vermelho";
  }
  if (nota < 8){
    return "laranja";
  }
  return "verde";
}

const TOM_STATUS = { ENVIADA: "azul", EM_ANALISE: "laranja", APROVADA: "verde", RECUSADA: "vermelho", CANCELADA: "cinza" };

export function Inicio(){
  const { estudante, estado, programas, dispatch } = useApp();
  const [menu, setMenu] = useState(false);
  const elegiveis = programas.filter(p => situacaoPrograma(estudante, p, estado.candidaturas).codigo === "ELEGIVEL").length;
  const ultima = estado.candidaturas.find(estaAtiva);
  const programaUltima = ultima ? programas.find(p => p.id === ultima.programaId) : null;
  const avisos = estado.avisos.slice(0, 3);
  const icone = { INTERCAMBIO: <Plane size={16} />, ARMARIO: <Bell size={16} />, FINANCEIRO: <Mail size={16} /> };

  const abrirAviso = aviso => {
    dispatch({ tipo: "LER_AVISO", id: aviso.id });
    if (aviso.destino){
      navegar(aviso.destino);
    }
  };

  return (
    <div className="tela">
      <TopoPrincipal onMenu={() => setMenu(true)} />
      <Gaveta aberta={menu} onFechar={() => setMenu(false)} />
      <main className="conteudo">
        <section className="card">
          <h2 className="ola">Olá {estudante.primeiroNome}!</h2>
          <ul className="avisos">
            {avisos.map(a => (
              <li key={a.id}>
                <button className={"aviso" + (a.destino ? " clicavel" : "")} onClick={() => abrirAviso(a)}>
                  <span className="aviso-icone">{icone[a.tipo]}</span>
                  <span className="aviso-texto">{a.texto}</span>
                  {!a.lido && a.tipo === "INTERCAMBIO" && <span className="ponto" aria-label="Não lido" />}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="banner-intercambio" onClick={() => navegar("/programas")} role="button" tabIndex={0} onKeyDown={e => e.key === "Enter" && navegar("/programas")}>
          <div className="banner-topo">
            <span className="banner-icone"><Globe size={22} /></span>
            <span className="novo">NOVO</span>
          </div>
          <h2>Intercâmbio</h2>
          <p>{elegiveis > 0 ? elegiveis + (elegiveis > 1 ? " programas abertos combinam" : " programa aberto combina") + " com o seu perfil." : "Veja os programas com inscrições abertas."}</p>
          {ultima && programaUltima && (
            <button className="banner-status" onClick={e => { e.stopPropagation(); navegar("/candidaturas"); }}>
              <Flag codigo={programaUltima.bandeira} tamanho={12} />
              <span>{programaUltima.universidade}</span>
              <Pill tom={TOM_STATUS[ultima.status]} pequeno>{STATUS_LABEL[ultima.status]}</Pill>
            </button>
          )}
          <span className="banner-cta">Explorar programas <ChevronRight size={18} /></span>
        </section>

        <h3 className="secao-titulo">Aulas de hoje</h3>
        {AULAS.map(a => (
          <section className="card aula" key={a.id}>
            {a.provaAlert && <div className="lable lable-prova">PROVA: <b>{a.prova}</b></div>}
            <div className="titulo-aula">{a.disciplina}</div>
            <p className="aula-local">Local e Horário: <b>{a.local} - {a.horario}</b></p>
            <div className="lables">
              <div className="lable lable-azul">FALTAS: <b>{a.frequencia}</b></div>
              <div className={"lable lable-" + corNota(a.nota)}>CR: <b>{a.nota}</b></div>
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

function CartaoPrograma({ programa }){
  const { estudante, estado } = useApp();
  const situacao = situacaoPrograma(estudante, programa, estado.candidaturas);
  const dias = diasAte(programa.prazoInscricao);
  const inativo = situacao.codigo === "ENCERRADO" || situacao.codigo === "ESGOTADO";
  return (
    <article className={"programa" + (inativo ? " inativo" : "")} onClick={() => navegar("/programa/" + programa.id)} role="button" tabIndex={0} onKeyDown={e => e.key === "Enter" && navegar("/programa/" + programa.id)}>
      <Capa programa={programa} altura={92}>
        <BotaoFavorito programaId={programa.id} />
      </Capa>
      <div className="programa-corpo">
        <h3>{programa.universidade}</h3>
        <p className="programa-meta"><Languages size={14} />{programa.idioma} {programa.nivelIdiomaMinimo} · {programa.duracao}</p>
        <div className="programa-rodape">
          <span className="programa-info">
            <CalendarDays size={14} />
            {dias < 0 ? "Encerrado em " + formatarData(programa.prazoInscricao) : dias === 0 ? "Último dia" : "Até " + formatarData(programa.prazoInscricao)}
          </span>
          <span className="programa-info"><Users size={14} />{programa.vagas} {programa.vagas === 1 ? "vaga" : "vagas"}</span>
        </div>
        <Pill tom={situacao.tom}>{situacao.codigo === "ELEGIVEL" && <Check size={13} />}{situacao.label}</Pill>
      </div>
    </article>
  );
}

export function Programas(){
  const { estudante, estado, programas } = useApp();
  const [filtros, setFiltros] = useState({ busca: "", pais: "", idioma: "", soElegiveis: false });
  const paises = useMemo(() => [...new Set(programas.map(p => p.pais))].sort(), [programas]);
  const idiomas = useMemo(() => [...new Set(programas.map(p => p.idioma))].sort(), [programas]);
  const lista = filtrarProgramas(programas, filtros, estudante, estado.candidaturas);
  const temFiltro = filtros.busca || filtros.pais || filtros.idioma || filtros.soElegiveis;
  const mudar = (campo, valor) => setFiltros(f => ({ ...f, [campo]: valor }));

  return (
    <div className="tela">
      <TopoVoltar titulo="Intercâmbio" voltarPara="/" direita={
        <button className="icone-btn" aria-label="Minhas candidaturas" onClick={() => navegar("/candidaturas")}><ClipboardList size={22} /></button>
      } />
      <main className="conteudo">
        <p className="intro">Programas de mobilidade com universidades parceiras. Verificamos os requisitos com base no seu perfil acadêmico.</p>
        <label className="busca">
          <Search size={18} />
          <input type="search" placeholder="Buscar universidade, cidade ou país" value={filtros.busca} onChange={e => mudar("busca", e.target.value)} />
          {filtros.busca && <button aria-label="Limpar busca" onClick={() => mudar("busca", "")}><X size={16} /></button>}
        </label>
        <div className="filtros" role="group" aria-label="Filtros">
          <span className="filtros-icone"><SlidersHorizontal size={16} /></span>
          <select className={"chip" + (filtros.pais ? " ativo" : "")} value={filtros.pais} onChange={e => mudar("pais", e.target.value)} aria-label="País">
            <option value="">País</option>
            {paises.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className={"chip" + (filtros.idioma ? " ativo" : "")} value={filtros.idioma} onChange={e => mudar("idioma", e.target.value)} aria-label="Idioma">
            <option value="">Idioma</option>
            {idiomas.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
          <button className={"chip" + (filtros.soElegiveis ? " ativo" : "")} aria-pressed={filtros.soElegiveis} onClick={() => mudar("soElegiveis", !filtros.soElegiveis)}>
            {filtros.soElegiveis && <Check size={14} />}Só elegíveis
          </button>
        </div>
        <div className="contagem">
          <span>{lista.length} {lista.length === 1 ? "programa encontrado" : "programas encontrados"}</span>
          {temFiltro && <button className="link" onClick={() => setFiltros({ busca: "", pais: "", idioma: "", soElegiveis: false })}>Limpar filtros</button>}
        </div>
        {lista.length === 0 ? (
          <Vazio
            icone={<Search size={30} />}
            titulo="Nenhum programa encontrado"
            texto="Tente outro termo de busca ou remova algum filtro."
            acao={<button className="btn btn-secundario" onClick={() => setFiltros({ busca: "", pais: "", idioma: "", soElegiveis: false })}>Limpar filtros</button>}
          />
        ) : (
          <div className="lista-programas">
            {lista.map(p => <CartaoPrograma key={p.id} programa={p} />)}
          </div>
        )}
      </main>
    </div>
  );
}

export function DetalhePrograma({ id }){
  const { estudante, estado, buscarPrograma } = useApp();
  const programa = buscarPrograma(id);
  if (!programa){
    return <NaoEncontrado />;
  }
  const { elegivel, requisitos, pendentes } = verificarElegibilidade(estudante, programa);
  const pode = podeCandidatar(estudante, programa, estado.candidaturas);
  const dias = diasAte(programa.prazoInscricao);

  return (
    <div className="tela com-rodape">
      <TopoVoltar titulo="Programa" voltarPara="/programas" direita={<BotaoFavorito programaId={programa.id} />} />
      <Capa programa={programa} altura={150} />
      <main className="conteudo">
        <h2 className="detalhe-titulo">{programa.universidade}</h2>
        <p className="detalhe-local"><MapPin size={15} />{programa.cidade}, {programa.pais}</p>
        <p className="detalhe-descricao">{programa.descricao}</p>

        <div className="grade-info">
          <div><Languages size={18} /><span>Idioma</span><strong>{programa.idioma} {programa.nivelIdiomaMinimo}</strong></div>
          <div><Clock size={18} /><span>Duração</span><strong>{programa.duracao}</strong></div>
          <div><Users size={18} /><span>Vagas</span><strong>{programa.vagas} de {programa.vagasTotais}</strong></div>
          <div><CalendarDays size={18} /><span>Inscrições</span><strong>{dias < 0 ? "Encerradas" : dias === 0 ? "Hoje" : dias + " dias"}</strong></div>
        </div>

        <div className="beneficio"><Award size={18} /><span>{programa.beneficio}</span></div>

        <h3 className="secao-titulo">Requisitos x seu perfil</h3>
        <section className="card requisitos">
          {requisitos.map(r => (
            <div className={"requisito" + (r.ok ? " ok" : " falta")} key={r.id}>
              <span className="requisito-icone">{r.ok ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}</span>
              <div className="requisito-texto">
                <strong>{r.label}</strong>
                <span>Exigido: {r.exigido}</span>
              </div>
              <span className="requisito-seu">Seu: <b>{r.seu}</b></span>
            </div>
          ))}
          <div className={"resumo-elegibilidade " + (elegivel ? "ok" : "falta")}>
            {elegivel ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span>{elegivel ? "Você atende a todos os requisitos deste programa." : "Você ainda não atende " + pendentes.length + (pendentes.length > 1 ? " requisitos." : " requisito.")}</span>
          </div>
        </section>
        {programa.cursosAceitos.length > 0 && (
          <p className="cursos-aceitos"><GraduationCap size={15} />Cursos aceitos: {programa.cursosAceitos.join(", ")}.</p>
        )}
      </main>
      <footer className="rodape-acao">
        {!pode.ok && <p className="rodape-motivo"><Info size={15} />{pode.motivo}</p>}
        {pode.codigo === "JA_CANDIDATOU" ? (
          <button className="btn btn-secundario btn-bloco" onClick={() => navegar("/candidaturas")}>Acompanhar candidatura</button>
        ) : (
          <button className="btn btn-primario btn-bloco" disabled={!pode.ok} onClick={() => navegar("/candidatura/" + programa.id)}>Candidatar-se</button>
        )}
      </footer>
    </div>
  );
}

function CampoArquivo({ id, rotulo, descricao, obrigatorio, arquivo, onArquivo }){
  const [erro, setErro] = useState(null);
  const input = useRef(null);
  const selecionar = e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f){
      return;
    }
    const problema = validarArquivo(f);
    if (problema){
      setErro(problema);
      onArquivo(null);
      return;
    }
    setErro(null);
    onArquivo({ nome: f.name, tamanho: f.size });
  };
  return (
    <div className={"doc" + (arquivo ? " anexado" : "") + (erro ? " com-erro" : "")}>
      <div className="doc-cabecalho">
        <span className="doc-icone"><FileText size={20} /></span>
        <div className="doc-texto">
          <strong>{rotulo}{obrigatorio ? <span className="obrigatorio"> *</span> : <span className="opcional"> (opcional)</span>}</strong>
          <span>{descricao}</span>
        </div>
      </div>
      {arquivo ? (
        <div className="doc-arquivo">
          <CheckCircle2 size={16} />
          <span className="doc-nome">{arquivo.nome}</span>
          <span className="doc-tamanho">{formatarTamanho(arquivo.tamanho)}</span>
          <button className="icone-btn" aria-label={"Remover " + rotulo} onClick={() => onArquivo(null)}><Trash2 size={16} /></button>
        </div>
      ) : (
        <>
          <input ref={input} id={id} type="file" accept=".pdf,.jpg,.jpeg,.png" className="oculto" onChange={selecionar} />
          <button className="btn btn-anexar" onClick={() => input.current.click()}><Upload size={16} />Anexar arquivo</button>
        </>
      )}
      {erro && <p className="erro"><AlertTriangle size={14} />{erro}</p>}
    </div>
  );
}

const PASSOS_PROCESSAMENTO = ["Validando documentos", "Verificando requisitos", "Registrando candidatura"];

export function Candidatura({ id }){
  const { estudante, estado, buscarPrograma, dispatch, mostrarToast } = useApp();
  const programa = buscarPrograma(id);
  const [etapa, setEtapa] = useState(1);
  const [proficiencia, setProficiencia] = useState(null);
  const [passaporte, setPassaporte] = useState(null);
  const [carta, setCarta] = useState("");
  const [periodo, setPeriodo] = useState("");
  const [aceite, setAceite] = useState(false);
  const [processando, setProcessando] = useState(-1);
  const [tentouAvancar, setTentouAvancar] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [etapa]);

  if (!programa){
    return <NaoEncontrado />;
  }
  const pode = podeCandidatar(estudante, programa, estado.candidaturas);
  if (!pode.ok && processando < 0){
    return (
      <div className="tela">
        <TopoVoltar titulo="Candidatura" voltarPara={"/programa/" + programa.id} />
        <main className="conteudo">
          <Vazio icone={<AlertTriangle size={30} />} titulo="Candidatura indisponível" texto={pode.motivo}
            acao={<button className="btn btn-primario" onClick={() => navegar("/programa/" + programa.id)}>Voltar ao programa</button>} />
        </main>
      </div>
    );
  }

  const nivel = estudante.idiomas[programa.idioma];
  const valido = {
    1: Boolean(proficiencia),
    2: carta.trim().length >= CARTA_MIN && Boolean(periodo),
    3: aceite
  };
  const dicas = {
    1: "Anexe o comprovante de proficiência para continuar.",
    2: !periodo ? "Escolha o semestre pretendido." : "A carta precisa ter pelo menos " + CARTA_MIN + " caracteres.",
    3: "Confirme que leu as regras do edital."
  };
  const semestres = ["1º semestre de 2027", "2º semestre de 2027"];

  const avancar = () => {
    if (!valido[etapa]){
      setTentouAvancar(true);
      return;
    }
    setTentouAvancar(false);
    if (etapa < 3){
      setEtapa(etapa + 1);
      return;
    }
    enviar();
  };

  const enviar = () => {
    setProcessando(0);
    let passo = 0;
    const timer = setInterval(() => {
      passo += 1;
      if (passo < PASSOS_PROCESSAMENTO.length){
        setProcessando(passo);
        return;
      }
      clearInterval(timer);
      const agora = new Date();
      const candidatura = {
        id: agora.getTime(),
        protocolo: gerarProtocolo(),
        programaId: programa.id,
        dataEnvio: agora.toISOString(),
        status: STATUS.ENVIADA,
        semestrePretendido: periodo,
        resultadoPrevisto: somarDias(programa.prazoInscricao, 15).toISOString(),
        documentos: {
          historico: "Histórico escolar (importado do portal)",
          proficiencia,
          passaporte,
          carta: carta.trim()
        },
        historicoStatus: [{ status: STATUS.ENVIADA, data: agora.toISOString() }]
      };
      dispatch({ tipo: "REGISTRAR_CANDIDATURA", candidatura, universidade: programa.universidade });
      mostrarToast("Candidatura enviada com sucesso", "sucesso");
      navegar("/sucesso/" + candidatura.id, true);
    }, 850);
  };

  return (
    <div className="tela com-rodape">
      <TopoVoltar titulo="Candidatura" voltarPara={"/programa/" + programa.id} />
      <div className="progresso" aria-label={"Etapa " + etapa + " de 3"}>
        {["Documentos", "Motivação", "Revisão"].map((nome, i) => (
          <div key={nome} className={"progresso-passo" + (etapa > i + 1 ? " feito" : "") + (etapa === i + 1 ? " atual" : "")}>
            <span className="progresso-bolinha">{etapa > i + 1 ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
            <span className="progresso-nome">{nome}</span>
          </div>
        ))}
      </div>
      <main className="conteudo">
        <div className="resumo-programa">
          <Flag codigo={programa.bandeira} tamanho={18} />
          <div>
            <strong>{programa.universidade}</strong>
            <span>{programa.cidade}, {programa.pais} · {programa.duracao}</span>
          </div>
        </div>

        {etapa === 1 && (
          <section className="etapa">
            <h2>Documentos</h2>
            <p className="etapa-ajuda">Formatos aceitos: PDF, JPG ou PNG, até {TAMANHO_MAXIMO_MB} MB.</p>
            <div className="doc anexado automatico">
              <div className="doc-cabecalho">
                <span className="doc-icone"><FileText size={20} /></span>
                <div className="doc-texto">
                  <strong>Histórico escolar</strong>
                  <span>Importado automaticamente do portal do aluno.</span>
                </div>
                <Pill tom="verde" pequeno><Check size={12} />Pronto</Pill>
              </div>
            </div>
            <CampoArquivo id="proficiencia" rotulo={"Comprovante de " + programa.idioma.toLowerCase()} descricao={"Certificado de nível " + programa.nivelIdiomaMinimo + " ou superior. Seu nível: " + (nivel || "—") + "."} obrigatorio arquivo={proficiencia} onArquivo={setProficiencia} />
            <CampoArquivo id="passaporte" rotulo="Passaporte" descricao="Pode ser enviado depois, até a confirmação da vaga." obrigatorio={false} arquivo={passaporte} onArquivo={setPassaporte} />
          </section>
        )}

        {etapa === 2 && (
          <section className="etapa">
            <h2>Motivação</h2>
            <fieldset className="radios">
              <legend>Semestre pretendido <span className="obrigatorio">*</span></legend>
              {semestres.map(s => (
                <label key={s} className={"radio" + (periodo === s ? " ativo" : "")}>
                  <input type="radio" name="semestre" value={s} checked={periodo === s} onChange={() => setPeriodo(s)} />
                  <span>{s}</span>
                </label>
              ))}
            </fieldset>
            <label className="campo-texto">
              <span>Carta de motivação <span className="obrigatorio">*</span></span>
              <textarea
                rows={9}
                maxLength={CARTA_MAX}
                placeholder={"Conte por que você quer estudar na " + programa.universidade + " e como isso se conecta à sua formação."}
                value={carta}
                onChange={e => setCarta(e.target.value)}
              />
              <span className={"contador-carta" + (carta.trim().length >= CARTA_MIN ? " ok" : "")}>
                {carta.trim().length >= CARTA_MIN ? <Check size={13} /> : null}
                {carta.trim().length}/{CARTA_MIN} caracteres mínimos
              </span>
            </label>
          </section>
        )}

        {etapa === 3 && (
          <section className="etapa">
            <h2>Revisão</h2>
            <div className="card revisao">
              <div><span>Aluno</span><strong>{estudante.nome} · {estudante.matricula}</strong></div>
              <div><span>Curso</span><strong>{estudante.curso}, {estudante.periodo}º período</strong></div>
              <div><span>Semestre pretendido</span><strong>{periodo}</strong></div>
              <div><span>Documentos</span><strong>Histórico, proficiência{passaporte ? ", passaporte" : ""}</strong></div>
              <div><span>Carta de motivação</span><strong>{carta.trim().length} caracteres</strong></div>
              <button className="link" onClick={() => setEtapa(1)}>Editar informações</button>
            </div>
            {!passaporte && <p className="aviso-suave"><Info size={15} />O passaporte poderá ser enviado depois da aprovação.</p>}
            <label className={"checkbox" + (aceite ? " ativo" : "")}>
              <input type="checkbox" checked={aceite} onChange={e => setAceite(e.target.checked)} />
              <span>Li e aceito as regras do edital de mobilidade e confirmo que as informações são verdadeiras.</span>
            </label>
            <p className="aviso-suave"><Info size={15} />Você pode ter até {MAX_CANDIDATURAS_ATIVAS} candidaturas ativas ao mesmo tempo.</p>
          </section>
        )}
      </main>
      <footer className="rodape-acao">
        {tentouAvancar && !valido[etapa] && <p className="rodape-motivo erro-texto"><AlertTriangle size={15} />{dicas[etapa]}</p>}
        <div className="rodape-botoes">
          {etapa > 1 && <button className="btn btn-secundario" onClick={() => { setTentouAvancar(false); setEtapa(etapa - 1); }}>Voltar</button>}
          <button className={"btn btn-primario btn-bloco" + (!valido[etapa] ? " parece-desativado" : "")} onClick={avancar}>
            {etapa < 3 ? "Continuar" : "Enviar candidatura"}
          </button>
        </div>
      </footer>

      {processando >= 0 && (
        <div className="processando" role="alertdialog" aria-live="assertive" aria-label="Enviando candidatura">
          <div className="processando-caixa">
            <Loader2 size={38} className="girando" />
            <h2>Enviando candidatura</h2>
            <ul>
              {PASSOS_PROCESSAMENTO.map((p, i) => (
                <li key={p} className={i < processando ? "feito" : i === processando ? "atual" : ""}>
                  <span>{i < processando ? <Check size={14} strokeWidth={3} /> : i + 1}</span>{p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export function Sucesso({ id }){
  const { estado, buscarPrograma } = useApp();
  const candidatura = estado.candidaturas.find(c => String(c.id) === String(id));
  if (!candidatura){
    return <NaoEncontrado />;
  }
  const programa = buscarPrograma(candidatura.programaId);
  return (
    <div className="tela tela-sucesso">
      <main className="conteudo sucesso">
        <div className="sucesso-check"><Check size={46} strokeWidth={3} /></div>
        <h1>Candidatura enviada!</h1>
        <p>Sua candidatura para a <b>{programa.universidade}</b> foi registrada. Você receberá um aviso na tela inicial a cada atualização.</p>
        <div className="card protocolo">
          <div><span>Protocolo</span><strong>{candidatura.protocolo}</strong></div>
          <div><span>Enviada em</span><strong>{formatarDataHora(candidatura.dataEnvio)}</strong></div>
          <div><span>Resultado previsto</span><strong>{formatarData(candidatura.resultadoPrevisto)}</strong></div>
        </div>
        <button className="btn btn-primario btn-bloco" onClick={() => navegar("/candidaturas", true)}>Acompanhar candidatura</button>
        <button className="btn btn-texto btn-bloco" onClick={() => navegar("/", true)}>Voltar ao início</button>
      </main>
    </div>
  );
}

function LinhaDoTempo({ candidatura }){
  const data = status => {
    const h = candidatura.historicoStatus.find(x => x.status === status);
    return h ? formatarDataHora(h.data) : null;
  };
  if (candidatura.status === STATUS.CANCELADA){
    return (
      <ol className="timeline">
        <li className="feito"><span className="tl-bolinha" /><div><strong>Enviada</strong><span>{data(STATUS.ENVIADA)}</span></div></li>
        <li className="cancelado"><span className="tl-bolinha" /><div><strong>Cancelada por você</strong><span>{data(STATUS.CANCELADA)}</span></div></li>
      </ol>
    );
  }
  const emAnalise = data(STATUS.EM_ANALISE);
  const passos = [
    { nome: "Enviada", info: data(STATUS.ENVIADA), feito: true },
    { nome: "Em análise", info: emAnalise || "Aguardando a assessoria internacional", feito: Boolean(emAnalise) },
    { nome: "Resultado", info: "Previsto para " + formatarData(candidatura.resultadoPrevisto), feito: candidatura.status === STATUS.APROVADA },
    { nome: "Preparação para embarque", info: "Documentos de viagem e matrícula", feito: false }
  ];
  const atual = passos.findIndex(p => !p.feito);
  return (
    <ol className="timeline">
      {passos.map((p, i) => (
        <li key={p.nome} className={(p.feito ? "feito" : "") + (i === atual ? " atual" : "")}>
          <span className="tl-bolinha">{p.feito && <Check size={10} strokeWidth={4} />}</span>
          <div><strong>{p.nome}</strong><span>{p.info}</span></div>
        </li>
      ))}
    </ol>
  );
}

export function MinhasCandidaturas(){
  const { estado, buscarPrograma, atualizarStatus, mostrarToast } = useApp();
  const [cancelando, setCancelando] = useState(null);
  const lista = [...estado.candidaturas].sort((a, b) => Number(estaAtiva(b)) - Number(estaAtiva(a)));
  const confirmarCancelamento = () => {
    atualizarStatus(cancelando.id, STATUS.CANCELADA);
    mostrarToast("Candidatura cancelada. A vaga foi liberada.", "info");
    setCancelando(null);
  };
  const programaCancelando = cancelando ? buscarPrograma(cancelando.programaId) : null;

  return (
    <div className="tela">
      <TopoVoltar titulo="Minhas candidaturas" voltarPara="/programas" />
      <main className="conteudo">
        {lista.length === 0 ? (
          <Vazio
            icone={<Plane size={30} />}
            titulo="Nenhuma candidatura ainda"
            texto="Encontre um programa compatível com seu perfil e envie sua primeira candidatura."
            acao={<button className="btn btn-primario" onClick={() => navegar("/programas")}>Explorar programas</button>}
          />
        ) : lista.map(c => {
          const programa = buscarPrograma(c.programaId);
          const podeCancelar = c.status === STATUS.ENVIADA || c.status === STATUS.EM_ANALISE;
          return (
            <section className={"card candidatura" + (c.status === STATUS.CANCELADA ? " cancelada" : "")} key={c.id}>
              <div className="candidatura-topo">
                <div className="mini-capa" style={{ background: "linear-gradient(135deg, " + programa.cores[0] + ", " + programa.cores[1] + ")" }}>
                  <Flag codigo={programa.bandeira} tamanho={14} />
                </div>
                <div className="candidatura-titulo">
                  <strong>{programa.universidade}</strong>
                  <span>Protocolo {c.protocolo}</span>
                </div>
                <Pill tom={TOM_STATUS[c.status]} pequeno>{STATUS_LABEL[c.status]}</Pill>
              </div>
              <LinhaDoTempo candidatura={c} />
              <div className="candidatura-acoes">
                <button className="link" onClick={() => navegar("/programa/" + programa.id)}>Ver programa</button>
                {podeCancelar && <button className="link perigo" onClick={() => setCancelando(c)}>Cancelar candidatura</button>}
              </div>
            </section>
          );
        })}
      </main>
      <Modal
        aberto={Boolean(cancelando)}
        titulo="Cancelar candidatura?"
        texto={programaCancelando ? "Sua candidatura para a " + programaCancelando.universidade + " será cancelada e a vaga ficará disponível para outros alunos." : ""}
        confirmar="Cancelar candidatura"
        cancelar="Manter"
        perigo
        onConfirmar={confirmarCancelamento}
        onCancelar={() => setCancelando(null)}
      />
    </div>
  );
}

export function Perfil(){
  const { estudante, dispatch, mostrarToast } = useApp();
  const [confirmar, setConfirmar] = useState(false);
  return (
    <div className="tela">
      <TopoVoltar titulo="Perfil acadêmico" voltarPara="/" />
      <main className="conteudo">
        <section className="card perfil">
          <div className="avatar grande">{estudante.nome.split(" ").map(p => p[0]).join("")}</div>
          <h2>{estudante.nome}</h2>
          <span>Matrícula {estudante.matricula}</span>
        </section>
        <section className="card revisao">
          <div><span>Curso</span><strong>{estudante.curso}</strong></div>
          <div><span>Período</span><strong>{estudante.periodo}º</strong></div>
          <div><span>Coeficiente de rendimento (CR)</span><strong>{estudante.cr.toFixed(1).replace(".", ",")}</strong></div>
          {Object.entries(estudante.idiomas).map(([idioma, nivel]) => (
            <div key={idioma}><span>{idioma}</span><strong>{nivel}</strong></div>
          ))}
        </section>
        <p className="aviso-suave"><Sparkles size={15} />Esses dados são usados para verificar sua elegibilidade nos programas de intercâmbio.</p>
        <button className="btn btn-secundario btn-bloco" onClick={() => setConfirmar(true)}><RotateCcw size={16} />Reiniciar demonstração</button>
      </main>
      <Modal
        aberto={confirmar}
        titulo="Reiniciar demonstração?"
        texto="Todas as candidaturas, favoritos e avisos desta simulação serão apagados."
        confirmar="Reiniciar"
        cancelar="Voltar"
        perigo
        onConfirmar={() => {
          dispatch({ tipo: "RESET" });
          setConfirmar(false);
          mostrarToast("Demonstração reiniciada", "info");
          navegar("/", true);
        }}
        onCancelar={() => setConfirmar(false)}
      />
    </div>
  );
}

export function NaoEncontrado(){
  return (
    <div className="tela">
      <TopoVoltar titulo="Inatel" voltarPara="/" />
      <main className="conteudo">
        <Vazio icone={<Search size={30} />} titulo="Página não encontrada" texto="O conteúdo que você procura não existe ou foi removido."
          acao={<button className="btn btn-primario" onClick={() => navegar("/")}>Ir para o início</button>} />
      </main>
    </div>
  );
}
