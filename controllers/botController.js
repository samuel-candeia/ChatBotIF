const { enviarComDigitando } = require("../utils/mensagemUtils");
const { tratarNome } = require("../handlers/nomeHandler");
const { tratarCampus } = require("../handlers/campusHandler");
const { tratarCurso } = require("../handlers/cursosHandler");
const { tratarServico } = require("../handlers/servicoHandler");
const { tratarAluno } = require("../handlers/alunoHandler");
const { tratarModalidadeCurso } = require("../handlers/modalidadeCursoHandler");
const { tratarModalidadeAluno } = require("../handlers/modalidadeAlunoHandler");

const usuarios = {};

// ===== Início controle de inatividade =====
const timersInatividade = {};
const TEMPO_INATIVIDADE_MS = 3 * 60 * 1000; // 3 minutos

//Limpa o Timer
function limparTimer(numero) {
  if (timersInatividade[numero]) {
    clearTimeout(timersInatividade[numero]);
    delete timersInatividade[numero];
  }
}
//Inicia ou reseta o time
function iniciarOuResetarTimer(client, numero) {
  // reseta
  limparTimer(numero);

  timersInatividade[numero] = setTimeout(() => {
    const usuario = usuarios[numero];
    // Se ainda existir sessão, encerra
    if (usuario) {
      const nome = usuario?.nome || "Olá";
      enviarComDigitando(client, numero, `*${nome}*, parece que você se ausentou por um momento, então encerrei o atendimento por aqui.\nMas não se preocupe! Quando quiser, é só me chamar.👋`);
      delete usuarios[numero];
    }

    limparTimer(numero);
  }, TEMPO_INATIVIDADE_MS);
}
// ===== Fim controle de inatividade =====

//Método para encerrar a sessão do usuário, quanto ele não deseja mais atendimento
function encerrarSessao(client, numero, usuario, motivo = "") {
  
  const nome = usuario?.nome || "Olá";

  const msg = `*${nome}*, muito obrigado pelo seu contato.\nVou encerrar o seu atendimento, mas se precisar de algo novamente, é só mandar mensagem. 👋`;

  enviarComDigitando(client, numero, msg);
  limparTimer(numero);
  delete usuarios[numero];
}

module.exports = {
  processarMensagem(client, message) {
    const numero = message.from;
    const textoOriginal = message.body.trim();
    const texto = textoOriginal.toLowerCase();
    
    /// Sempre que chega mensagem válida, reseta o timer
    iniciarOuResetarTimer(client, numero);

    //Verifica se o usuário encerrou o atendimento
    if (texto === "encerrar" || texto === "sair") {
      //enviarComDigitando(client, numero, `Oi *${usuario.nome}*, muito obrigado pelo seu contato.\nVou encerrar o seu atendimento, mas se precisar de algo novamente, é só mandar mensagem. 👋`);
      //delete usuarios[numero];
      //limparTimer(numero);
      encerrarSessao(client, numero, usuarios[numero]);
      return;
    }

    //Inicia o atendimento do usuário perguntando o seu nome
    if (!usuarios[numero]) {
      usuarios[numero] = { etapa: "nome" };
      enviarComDigitando(client, numero, "Olá! 👋 Sou o assistente virtual do *IFSUDESTEMG*.\nAntes de começarmos, como posso te chamar?");
      return;
    }

    const usuario = usuarios[numero];
    let resultado;
    
    if (usuario.etapa === "nome") resultado = tratarNome(usuario, client, numero, textoOriginal);
    else if (usuario.etapa === "aluno") resultado = tratarAluno(usuario, client, numero, texto);
    else if (usuario.etapa === "campus") resultado = tratarCampus(usuario, client, numero, textoOriginal, texto);
    else if (usuario.etapa === "modalidadeAluno") resultado = tratarModalidadeAluno(usuario, client, numero, textoOriginal, texto);
    else if (usuario.etapa === "curso") resultado = tratarCurso(usuario, client, numero, textoOriginal, texto);
    else if (usuario.etapa === "servico") resultado = tratarServico(usuario, client, numero, textoOriginal, texto);
    else if (usuario.etapa === "modalidadeCurso") resultado = tratarModalidadeCurso(usuario, client, numero, textoOriginal, texto);
    
    // Encerra o atendimento quando solicitado pelo usuário
    if (usuarios[numero] && usuarios[numero].etapa === "encerrarAtendimento") {
        encerrarSessao(client, numero, usuarios[numero]);
        return;
      }
    
    return resultado;

  }
};
