const ModalidadeModel = require("../models/ModalidadeModel");
const { enviarComDigitando } = require("../utils/mensagemUtils");
const { montarListaCampi, montarListaServicos, montarListaCursos, montarListaModalidades } = require("../utils/listaUtils");

// Conteúdo de resposta por serviço (chave = id do serviço na tabela "servicos").
// Enquanto um serviço não tiver conteúdo cadastrado aqui, o bot avisa o usuário.
const respostasServicos = {
  // Exemplo: 3: "📅 O Calendário Acadêmico está disponível em: <link oficial>",
};

function tratarServico(usuario, client, numero, textoOriginal, texto) {
  
  // Opção de voltar para o menu anterior
  if (textoOriginal === "0" || texto === "voltar") {
    
    //Verifica se o usuário é aluno. Se for volta para o menu Lista Cursos
    if (usuario.ehAluno) {
      usuario.etapa = "curso";// Define a próxima etapa - curso

        const lista = montarListaCursos(usuario.listaCursos || []);
      
      enviarComDigitando(
        client,
        numero,
        `📚 Você é aluno(a) de qual *curso*?\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
      );
      return;
    }
    
      // Se o usário não for aluno volta para o menu Lista Campi
      usuario.etapa = "campus";// Define a próxima etapa - campus

      const listaCampi = montarListaCampi(usuario.listaCampi || []);
      enviarComDigitando(
        client,
        numero,
          `Perfeito!*${usuario.nome}* 🙌\n\n📋 De qual *campus* você deseja informações?\n\n${listaCampi}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
      );
      return;

  }

  let servicoEscolhido = null;//Variável para armazenar o servico que o usuário selecionou

  // Verifica se o texto original digitado pelo usuário é um número
  if (!isNaN(textoOriginal)) {
    const opcao = parseInt(textoOriginal, 10);
    servicoEscolhido = (usuario.listaServicos || [])[opcao - 1];
  } else {
    servicoEscolhido = (usuario.listaServicos || []).find(c => c.nome.toLowerCase() === texto);
  }

  //Verifica se o usuário selecionou um serviço válido
  if (!servicoEscolhido) {
    const lista = montarListaServicos(usuario.listaServicos);
    enviarComDigitando(client, numero, `Hmm, acho que esse serviço não está na lista 🤔. Dá uma olhadinha nas opções e tente novamente:\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`);    return;
  }

  usuario.servico = servicoEscolhido;//armazena o servico selecionado
  // Pega o nome do serviço escolhido pelo usuário e converte para letras minúsculas
  const nomeServico = servicoEscolhido.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  
  // Serviço "Cursos Ofertados" (identificado pelo nome, não pelo id)
  if (nomeServico === "cursos ofertados") {
    
    usuario.etapa = "modalidadeCurso";

    ModalidadeModel.listarModalidadesPorCampus(usuario.campus.id, (err, modalidades) => {
      if (err) return enviarComDigitando(client, numero, "❌ Erro ao buscar modalidades.");

      // Verifica se existe modalidade. Se não existir nenhuma modalidade, significa que não há cursos cadastrados
      if (!modalidades || modalidades.length === 0) {
        return enviarComDigitando(
          client,
          numero,
          `😕 Poxa! Ainda não encontramos *cursos cadastrados* para o campus *${usuario.campus.nome}*.\n\nVocê pode digitar *voltar* ou *0* para escolher outro serviço ou campus.`
        );
      }

      usuario.listaModalidades = modalidades;

      const listaModalidades = montarListaModalidades(modalidades);
      enviarComDigitando(
        client,
        numero,
        `📚 Antes de mostrar os cursos, escolha a *modalidade*:\n\n${listaModalidades}\n\nDigite *voltar* ou *0* para retornar.`
      );
    });

  return;
  }
  // Demais serviços: responde com o conteúdo cadastrado ou, se estiver vazio, avisa o usuário
  const resposta = respostasServicos[servicoEscolhido.id];

  if (!resposta) {
    const lista = montarListaServicos(usuario.listaServicos);
    enviarComDigitando(
      client,
      numero,
      `😕 Ainda não tenho informações cadastradas sobre *${servicoEscolhido.nome}*.\n\nPor enquanto, procure a secretaria acadêmica do seu campus para esse assunto.\n\nSe preferir, escolha outro serviço:\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
    return;
  }

  enviarComDigitando(
    client,
    numero,
    `${resposta}\n\nDigite o número de outro serviço para continuar ou *voltar* / *0* para retornar ao menu anterior.`
  );
}

module.exports = { tratarServico };