import { AppProvider, useRota } from "./store.jsx";
import { Toast } from "./components.jsx";
import { Inicio, Programas, DetalhePrograma, Candidatura, Sucesso, MinhasCandidaturas, Perfil, NaoEncontrado } from "./screens.jsx";

function Roteador(){
  const rota = useRota();
  const partes = rota.split("/").filter(Boolean);
  let tela;
  if (partes.length === 0){
    tela = <Inicio />;
  } else if (partes[0] === "programas"){
    tela = <Programas />;
  } else if (partes[0] === "programa" && partes[1]){
    tela = <DetalhePrograma id={partes[1]} />;
  } else if (partes[0] === "candidatura" && partes[1]){
    tela = <Candidatura id={partes[1]} />;
  } else if (partes[0] === "sucesso" && partes[1]){
    tela = <Sucesso id={partes[1]} />;
  } else if (partes[0] === "candidaturas"){
    tela = <MinhasCandidaturas />;
  } else if (partes[0] === "perfil"){
    tela = <Perfil />;
  } else {
    tela = <NaoEncontrado />;
  }
  return <div className="transicao" key={rota}>{tela}</div>;
}

export default function App(){
  return (
    <AppProvider>
      <div className="app">
        <Roteador />
        <Toast />
      </div>
    </AppProvider>
  );
}
