const CursoModel = require("../models/CursoModel");
const { enviarComDigitando } = require("../utils/mensagemUtils");
const { montarListaCampi, montarListaCursos, montarListaModalidades } = require("../utils/listaUtils");

function tratarModalidadeAluno(usuario, client, numero, textoOriginal, texto) {

  // Opção de voltar para o menu anterior
  if (textoOriginal === "0" || texto === "voltar") {

    usuario.etapa = "campus";
    const lista = montarListaCampi(usuario.listaCampi || []);
    enviarComDigitando(
    client,
    numero,
    `Tudo bem! 😊\n\n🏫 Selecione o seu *campus*:\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
    return;
    
  }

  const indice = parseInt(textoOriginal, 10) - 1; 
  const modalidadeEscolhida = usuario.listaModalidades[indice];

  if (!modalidadeEscolhida) {
    const lista = montarListaModalidades(usuario.listaModalidades || []);
        enviarComDigitando(client, numero, `Hmm, acho que essa modalidade não está na lista 🤔. Dá uma olhadinha nas opções e tente novamente:\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`);
    return;
  }

  usuario.modalidade = modalidadeEscolhida;

  CursoModel.listarCursosPorCampusEModalidade(usuario.campus.id, modalidadeEscolhida.id, (err, cursos) => {
    if (err) return enviarComDigitando(client, numero, "❌ Erro ao buscar cursos.");

    if (!cursos || cursos.length === 0) {
      return enviarComDigitando(
        client,
        numero,
        `😕 Não encontrei cursos na modalidade *${modalidadeEscolhida.nome}* para o campus *${usuario.campus.nome}*.\n\nDigite *voltar* ou *0* para escolher outra modalidade.`
      );
    }

    // Caso tenha mais de uma modalidade lista as modalidade 
    usuario.etapa = "curso";

    const listaCursos = montarListaCursos(cursos);
    usuario.listaCursos = cursos;
    
    enviarComDigitando(
      client,
      numero,
      `📚 Você é aluno(a) de qual *curso ${modalidadeEscolhida.nome}*?\n\n${listaCursos}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
  });
}

module.exports = { tratarModalidadeAluno };