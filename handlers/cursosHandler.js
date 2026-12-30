const ServicoModel = require("../models/ServicoModel");
const ModalidadeModel = require("../models/ModalidadeModel");
const { enviarComDigitando } = require("../utils/mensagemUtils");
const {
  montarListaCampi,
  montarListaCursos,
  montarListaServicos,
  montarListaModalidades
} = require("../utils/listaUtils");

function tratarCurso(usuario, client, numero, textoOriginal, texto) {

  // ===== Opção de voltar para o menu anterior =====
  if (textoOriginal === "0" || texto === "voltar") {

    // Se for aluno -> volta para modalidade do aluno
    if (usuario.ehAluno) {
      usuario.etapa = "modalidadeAluno";

      const listaModalidades = montarListaModalidades(usuario.listaModalidades || []);

      enviarComDigitando(
        client,
        numero,
        `Tudo bem! 😊\nQual a *modalidade* do seu curso?\n\n${listaModalidades}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
      );
      return;
    }

    // Se não for aluno  volta para campus
    usuario.etapa = "campus";

    const listaCampi = montarListaCampi(usuario.listaCampi || []);

    enviarComDigitando(
      client,
      numero,
      `Tudo bem! 😊\n🏫 Para qual *campus* você gostaria de informação?\n\n${listaCampi}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
    return;
  }

  
  // Se a última pergunta foi "Você gostaria de mais alguma informação?"
  if (usuario.aguardandoMaisInfo) {
    const resp = (textoOriginal || "").trim().toLowerCase();

    const ehSim = ["1", "sim", "s"].includes(resp);
    const ehNao = ["2", "não", "nao", "n"].includes(resp);

    if (!ehSim && !ehNao) {
      enviarComDigitando(client, numero, "Só pra eu entender 😊\n1 - Sim\n2 - Não");
      return;
    }

    usuario.aguardandoMaisInfo = false;

    if (ehSim) {
      // Voltar para lista de serviços
      usuario.etapa = "servico";

      ServicoModel.listarPorCampus(usuario.campus.id, (err, servicos) => {
        if (err) return enviarComDigitando(client, numero, "❌ Erro ao buscar serviços.");

        if (!servicos || servicos.length === 0) {
          usuario.etapa = "campus";
          return enviarComDigitando(
            client,
            numero,
            `😕 Ops! No momento, não encontramos *serviços disponíveis* no campus *${usuario.campus.nome}* para consulta.\n\nEscolha outro campus ou digite *voltar* / *0* para retornar ao menu anterior.`
          );
        }

        usuario.listaServicos = servicos;
        const listaServicos = montarListaServicos(servicos);

        enviarComDigitando(
          client,
          numero,
          `Perfeito! *${usuario.nome}* 🙌\n\n📋 Qual informação você precisa?\n\n${listaServicos}\n\nDigite *voltar* / *0* para retornar ao menu anterior.`
        );
      });

      return;
    }

    // Se encerra o atendimento
    usuario.etapa = "encerrarAtendimento";
    return;
  }

  
  // ===== Proteção: evita erros =====
  if (!usuario.listaCursos || usuario.listaCursos.length === 0) {
    if (usuario.ehAluno) {
      usuario.etapa = "modalidadeAluno";
      const listaModalidades = montarListaModalidades(usuario.listaModalidades || []);
      enviarComDigitando(
        client,
        numero,
        `😕 Não encontrei a lista de cursos no momento.\nVamos escolher a *modalidade* novamente:\n\n${listaModalidades}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
      );
      return;
    }

    usuario.etapa = "campus";
    const listaCampi = montarListaCampi(usuario.listaCampi || []);
    enviarComDigitando(
      client,
      numero,
      `😕 Não encontrei a lista de cursos no momento.\nVamos selecionar o *campus* novamente:\n\n${listaCampi}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
    return;
  }

  // ===== Seleção do curso =====
  let cursoEscolhido = null;

  // Verifica se o texto original digitado pelo usuário é um número
  if (!isNaN(textoOriginal)) {
    const opcao = parseInt(textoOriginal, 10);
    //cursoEscolhido = usuario.listaCursos.find(c => c.id === parseInt(textoOriginal, 10));
    cursoEscolhido = (usuario.listaCursos || [])[opcao - 1];
  } else {
    //cursoEscolhido = usuario.listaCursos.find(c => c.nome.toLowerCase() === texto);
    cursoEscolhido = (usuario.listaCursos || []).find(c => c.nome.toLowerCase() === texto);
  }

  // Verifica se o usuário selecionou um curso válido
  if (!cursoEscolhido) {
    const lista = montarListaCursos(usuario.listaCursos || []);
        enviarComDigitando(client, numero, `Hmm, acho que esse curso não está na lista 🤔. Dá uma olhadinha nas opções e tente novamente:\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`);
    return;
  }

  // Salva o curso selecionado
  usuario.curso = cursoEscolhido;

  // Se for aluno apresenta lista de serviços
  if (usuario.ehAluno) {
    usuario.etapa = "servico";

    ServicoModel.listarPorCampus(usuario.campus.id, (err, servicos) => {
      if (err) {
        enviarComDigitando(client, numero, "❌ Erro ao buscar serviços.");
        return;
      }

      if (!servicos || servicos.length === 0) {
        usuario.etapa = "campus";
        enviarComDigitando(
          client,
          numero,
          `😕 Ops! No momento, não encontramos *serviços disponíveis* no campus *${usuario.campus.nome}* para consulta.\n\nEscolha outro campus ou digite *voltar* ou *0* para retornar ao menu anterior.`
        );
        return;
      }

      usuario.listaServicos = servicos;
      const listaServicos = montarListaServicos(servicos);

      enviarComDigitando(
        client,
        numero,
        `Perfeito! *${usuario.nome}* 🙌\n\n📋 Qual informação você precisa?\n\n${listaServicos}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
      );
    });

    return;
  }

  // Se não for aluno apresenta lista de modalidades
  usuario.etapa = "modalidadeCurso";

  ModalidadeModel.listarPorCampus(usuario.campus.id, (err, modalidades) => {
    if (err) {
      enviarComDigitando(client, numero, "❌ Erro ao buscar modalidades.");
      return;
    }

    if (!modalidades || modalidades.length === 0) {
      usuario.etapa = "campus";
      enviarComDigitando(
        client,
        numero,
        `😕 Ops! No momento, não encontramos *cursos/modalidades cadastrados* para o campus *${usuario.campus.nome}*.\n\nEscolha outro campus ou digite *voltar* ou *0* para retornar ao menu anterior.`
      );
      return;
    }

    usuario.listaModalidades = modalidades;
    const listaModalidades = montarListaModalidades(modalidades);

    enviarComDigitando(
      client,
      numero,
      `Certo! 😊\nAgora escolha a *modalidade* do curso:\n\n${listaModalidades}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
  });

  return;
}

module.exports = { tratarCurso };