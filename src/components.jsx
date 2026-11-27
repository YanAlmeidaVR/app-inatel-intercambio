import { useEffect } from "react";
import {
  Menu, User, ChevronLeft, Heart, Home, Globe, ClipboardList, GraduationCap, LogOut, X,
  CheckCircle2, AlertTriangle, Info, BookOpen
} from "lucide-react";
import { useApp, navegar } from "./store.jsx";
import { estaAtiva } from "./regras.js";

export function Flag({ codigo, tamanho = 22 }){
  const w = tamanho * 1.5;
  const h = tamanho;
  const comum = { width: w, height: h, viewBox: "0 0 30 20", className: "flag", role: "img", "aria-label": codigo };
  switch (codigo){
    case "IT":
      return <svg {...comum}><rect width="10" height="20" fill="#009246" /><rect x="10" width="10" height="20" fill="#fff" /><rect x="20" width="10" height="20" fill="#ce2b37" /></svg>;
    case "FR":
      return <svg {...comum}><rect width="10" height="20" fill="#0055a4" /><rect x="10" width="10" height="20" fill="#fff" /><rect x="20" width="10" height="20" fill="#ef4135" /></svg>;
    case "DE":
      return <svg {...comum}><rect width="30" height="7" fill="#000" /><rect y="6.6" width="30" height="7" fill="#dd0000" /><rect y="13.3" width="30" height="6.7" fill="#ffce00" /></svg>;
    case "ES":
      return <svg {...comum}><rect width="30" height="20" fill="#aa151b" /><rect y="5" width="30" height="10" fill="#f1bf00" /></svg>;
    case "PT":
      return <svg {...comum}><rect width="30" height="20" fill="#da291c" /><rect width="12" height="20" fill="#046a38" /><circle cx="12" cy="10" r="4" fill="#ffe900" stroke="#da291c" strokeWidth="1" /></svg>;
    case "FI":
      return <svg {...comum}><rect width="30" height="20" fill="#fff" /><rect x="8" width="5" height="20" fill="#002f6c" /><rect y="7.5" width="30" height="5" fill="#002f6c" /></svg>;
    case "CA":
      return <svg {...comum}><rect width="30" height="20" fill="#fff" /><rect width="7.5" height="20" fill="#d52b1e" /><rect x="22.5" width="7.5" height="20" fill="#d52b1e" /><path d="M15 4 L17 9 L20 8 L18 12 L19 13 L15 14 L11 13 L12 12 L10 8 L13 9 Z" fill="#d52b1e" /><rect x="14.5" y="13" width="1" height="3.5" fill="#d52b1e" /></svg>;
    default:
      return <svg {...comum}><rect width="30" height="20" fill="#ccc" /></svg>;
  }
}

export function Capa({ programa, altura = 104, children }){
  const fundo = "linear-gradient(135deg, " + programa.cores[0] + " 0%, " + programa.cores[1] + " 100%)";
  return (
    <div className="capa" style={{ background: fundo, height: altura }}>
      <div className="capa-padrao" />
      <div className="capa-local">
        <Flag codigo={programa.bandeira} tamanho={altura > 120 ? 22 : 16} />
        <span>{programa.cidade}, {programa.pais}</span>
      </div>
      {children}
    </div>
  );
}

export function Pill({ tom = "azul", children, pequeno = false }){
  return <span className={"pill pill-" + tom + (pequeno ? " pill-sm" : "")}>{children}</span>;
}

export function BotaoFavorito({ programaId }){
  const { estado, dispatch, mostrarToast } = useApp();
  const ativo = estado.favoritos.includes(programaId);
  return (
    <button
      className={"btn-fav" + (ativo ? " ativo" : "")}
      aria-label={ativo ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      onClick={e => {
        e.stopPropagation();
        dispatch({ tipo: "FAVORITAR", programaId });
        mostrarToast(ativo ? "Removido dos favoritos" : "Salvo nos favoritos", "info");
      }}
    >
      <Heart size={18} fill={ativo ? "currentColor" : "none"} />
    </button>
  );
}

export function TopoPrincipal({ onMenu }){
  return (
    <header className="topo topo-principal">
      <button className="icone-btn" aria-label="Abrir menu" onClick={onMenu}><Menu size={24} /></button>
      <span className="logo">Inatel</span>
      <button className="icone-btn" aria-label="Perfil acadêmico" onClick={() => navegar("/perfil")}><User size={24} /></button>
    </header>
  );
}

export function TopoVoltar({ titulo, voltarPara, direita = null }){
  return (
    <header className="topo topo-voltar">
      <button className="icone-btn" aria-label="Voltar" onClick={() => navegar(voltarPara)}><ChevronLeft size={26} /></button>
      <h1>{titulo}</h1>
      <div className="topo-direita">{direita}</div>
    </header>
  );
}

export function Gaveta({ aberta, onFechar }){
  const { estudante, estado } = useApp();
  const ativas = estado.candidaturas.filter(estaAtiva).length;
  const ir = caminho => {
    onFechar();
    navegar(caminho);
  };
  useEffect(() => {
    const tecla = e => {
      if (e.key === "Escape"){
        onFechar();
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onFechar]);
  return (
    <div className={"gaveta-fundo" + (aberta ? " aberta" : "")} onClick={onFechar} aria-hidden={!aberta}>
      <nav className="gaveta" onClick={e => e.stopPropagation()} aria-label="Menu principal">
        <button className="icone-btn gaveta-fechar" aria-label="Fechar menu" onClick={onFechar}><X size={22} /></button>
        <div className="gaveta-perfil">
          <div className="avatar">{estudante.nome.split(" ").map(p => p[0]).join("")}</div>
          <div>
            <strong>{estudante.nome}</strong>
            <span>{estudante.curso} · {estudante.periodo}º período</span>
          </div>
        </div>
        <ul>
          <li><button onClick={() => ir("/")}><Home size={20} />Início</button></li>
          <li><button onClick={() => ir("/")}><BookOpen size={20} />Minhas aulas</button></li>
          <li className="destaque"><button onClick={() => ir("/programas")}><Globe size={20} />Intercâmbio<span className="novo">NOVO</span></button></li>
          <li><button onClick={() => ir("/candidaturas")}><ClipboardList size={20} />Minhas candidaturas{ativas > 0 && <span className="contador">{ativas}</span>}</button></li>
          <li><button onClick={() => ir("/perfil")}><GraduationCap size={20} />Perfil acadêmico</button></li>
        </ul>
        <button className="gaveta-sair" onClick={onFechar}><LogOut size={20} />Sair</button>
      </nav>
    </div>
  );
}

export function Toast(){
  const { toast } = useApp();
  if (!toast){
    return null;
  }
  const icones = { sucesso: <CheckCircle2 size={18} />, erro: <AlertTriangle size={18} />, info: <Info size={18} /> };
  return (
    <div className={"toast toast-" + toast.tom} role="status" key={toast.id}>
      {icones[toast.tom]}
      <span>{toast.texto}</span>
    </div>
  );
}

export function Modal({ aberto, titulo, texto, confirmar, cancelar, onConfirmar, onCancelar, perigo = false }){
  if (!aberto){
    return null;
  }
  return (
    <div className="modal-fundo" onClick={onCancelar}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo" onClick={e => e.stopPropagation()}>
        <h2 id="modal-titulo">{titulo}</h2>
        <p>{texto}</p>
        <div className="modal-acoes">
          <button className="btn btn-secundario" onClick={onCancelar}>{cancelar}</button>
          <button className={"btn " + (perigo ? "btn-perigo" : "btn-primario")} onClick={onConfirmar}>{confirmar}</button>
        </div>
      </div>
    </div>
  );
}

export function Vazio({ icone, titulo, texto, acao }){
  return (
    <div className="vazio">
      <div className="vazio-icone">{icone}</div>
      <h2>{titulo}</h2>
      <p>{texto}</p>
      {acao}
    </div>
  );
}
