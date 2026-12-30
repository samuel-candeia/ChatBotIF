const CursoModel = require("../models/CursoModel");
const ServicoModel = require("../models/ServicoModel");
const ModalidadeModel = require("../models/ModalidadeModel");
const { enviarComDigitando } = require("../utils/mensagemUtils");
const { montarListaCampi, montarListaCursos, montarListaServicos, montarListaModalidades } = require("../utils/listaUtils");

function tratarCampus(usuario, client, numero, textoOriginal, texto) {
  
  // Opção de voltar para o menu anterior (Se é ou não aluno)
  if (textoOriginal === "0" || texto === "voltar") {
    usuario.etapa = "aluno";
    enviarComDigitando(
      client,
      numero,
      `Prazer, ${usuario.nome}! 😊\nVocê é aluno(a) do *IFSUDESTEMG*?`
    );
    return;
  }
  
  let campusEscolhido = null;//Variável para armazenar o campus que o usuário selecionou
  
  // Verifica se o texto original digitado pelo usuário é um número.
  if (!isNaN(textoOriginal)) { 
    const indice = parseInt(textoOriginal, 10) - 1; 
    campusEscolhido = usuario.listaCampi[indice]; 
  } else { 
    campusEscolhido = usuario.listaCampi.find(c => c.nome.toLowerCase() === texto); 
  }

  //Verifica se o usuário selecionou um campus válido
  if (!campusEscolhido) {
    const lista = montarListaCampi(usuario.listaCampi);
    enviarComDigitando(client, numero, `Hmm, acho que esse campus não está na lista 🤔. Dá uma olhadinha nas opções e tente novamente:\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`);
    return;
  }

  usuario.campus = campusEscolhido;//armazena o campus selecionado

  // Se for aluno pergunta a modalidade do curso
  if (usuario.ehAluno) {
    
    ModalidadeModel.listarModalidadesPorCampus(usuario.campus.id, (err, modalidades) => {
      if (err) return enviarComDigitando(client, numero, "❌ Erro ao buscar modalidades.");

      if (!modalidades || modalidades.length === 0) {
        usuario.etapa = "campus";
        return enviarComDigitando(
          client,
          numero,
          `😕 Ops! No momento, não encontramos *cursos/modalidades cadastrados* para o campus *${usuario.campus.nome}*.\n\nEscolha outro campus ou digite *voltar* ou *0* para retornar.`
        );
      }

      // guarda modalidades (com ID real do banco)
      usuario.listaModalidades = modalidades;

      // se só tem uma modalidade, já lista os cursos direto
      if (modalidades.length === 1) {
        usuario.modalidade = modalidades[0];
        usuario.etapa = "curso";

        CursoModel.listarCursosPorCampusEModalidade(usuario.campus.id, usuario.modalidade.id, (err2, cursos) => {
          if (err2) return enviarComDigitando(client, numero, "❌ Erro ao buscar cursos.");

          if (!cursos || cursos.length === 0) {
            return enviarComDigitando(
              client,
              numero,
              `😕 Não encontramos cursos na modalidade *${usuario.modalidade.nome}* para o campus *${usuario.campus.nome}*.\n\nDigite *voltar* ou *0* para retornar.`
            );
          }

          usuario.listaCursos = cursos;
          const listaCursos = montarListaCursos(cursos);

          enviarComDigitando(
            client,
            numero,
            `Você é aluno(a) de qual *curso*?\n\n${listaCursos}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
          );
        });

        return;
      }

      // Caso tenha mais de uma modalidade lista as modalidade 
      usuario.etapa = "modalidadeAluno";
      const listaModalidades = montarListaModalidades(modalidades);

      enviarComDigitando(
            client,
            numero,
            `Antes de você me falar qual o seu curso, me diga a *modalidade* 😊\n\n${listaModalidades}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
          );
        });

        return;
      }

  // Se não for aluno vao direto para serviços
  usuario.etapa = "servico";// Define a próxima etapa - servico

  ServicoModel.listarPorCampus(usuario.campus.id, (err, servicos) => {
    if (err) return enviarComDigitando(client, numero, "❌ Erro ao buscar serviços.");
    
    // Verifica se têm servicos cadastrados
    if (!servicos || servicos.length === 0) {
      usuario.etapa = "campus";// Define a próxima etapa - campus

      //Envia a mensagem final 
      enviarComDigitando(
        client,
        numero,
        `😕 Ops! No momento, não encontramos *serviços disponíveis* para consulta no campus *${usuario.campus.nome}*.\n\nEscolha outro campus ou digite *voltar* ou *0* para retornar ao menu anterior.`
      );
      return;
    }

    usuario.listaServicos = servicos; //Salva a lista no estado do usuário
    const listaServicos = montarListaServicos(servicos);//Monta texto com a lista dos servicos 
    
    //Envia a mensagem final 
    enviarComDigitando(
      client,
      numero,
      `Perfeito!*${usuario.nome}* 🙌\n\n📋 Qual informação você deseja sobre o Campus *${usuario.campus.nome}*:\n\n${listaServicos}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
  });
}

module.exports = { tratarCampus };
