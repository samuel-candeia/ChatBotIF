const CursoModel = require("../models/CursoModel");
const { enviarComDigitando } = require("../utils/mensagemUtils");
const { montarListaCursosOfertados, montarListaModalidades, montarListaServicos } = require("../utils/listaUtils");
require("../utils/listaUtils")

function tratarModalidadeCurso(usuario, client, numero, textoOriginal, texto) {

  // Opção de voltar para o menu anterior
  if (textoOriginal === "0" || texto === "voltar") {
    
    usuario.etapa = "servico";
    
    const lista = montarListaServicos(usuario.listaServicos || []);
    
    //Envia a mensagem final 
    enviarComDigitando(
      client,
      numero,
      `Perfeito!*${usuario.nome}* 🙌\n\n📋 Qual informação você precisa?\n\n${usuario.listaServicos}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
    return;
  }

  // valida número da modalidade
  const indice = parseInt(textoOriginal, 10) - 1;
  const modalidadeEscolhida = usuario.listaModalidades[indice];

  if (!modalidadeEscolhida) {
    const lista = montarListaModalidades(usuario.listaModalidades || []);
        enviarComDigitando(client, numero, `Hmm, acho que essa modalidade não está na lista 🤔. Dá uma olhadinha nas opções e tente novamente:\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`);
    return;
  }

  usuario.modalidade = modalidadeEscolhida;
  usuario.etapa = "curso";

  CursoModel.listarCursosPorCampusEModalidade(usuario.campus.id, modalidadeEscolhida.id, (err, cursos) => {
    if (err) return enviarComDigitando(client, numero, "❌ Erro ao buscar cursos.");

    if (!cursos || cursos.length === 0) {
      // pode acontecer se deletar cursos daquela modalidade
      return enviarComDigitando(
        client,
        numero,
        `😕 Não encontramos cursos na modalidade *${modalidadeEscolhida.nome}* para o campus *${usuario.campus.nome}*.\n\nDigite *voltar* ou *0* para escolher outra modalidade.`
      );
    }
    
    usuario.aguardandoMaisInfo = true;
    usuario.listaCursos = cursos;
    const listaCursos = montarListaCursosOfertados(cursos);
    
    enviarComDigitando(
      client,
      numero,
      `📚 *Curso(s) ${modalidadeEscolhida.nome}* que o *Campus ${usuario.campus.nome}* oferta:\n\n${listaCursos}\n\nVocê gostaria de mais alguma informação?`
    );
  });
}

module.exports = { tratarModalidadeCurso };