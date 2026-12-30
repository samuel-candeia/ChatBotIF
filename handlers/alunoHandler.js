/*const CampusModel = require("../models/CampusModel");
const { enviarComDigitando } = require("../utils/mensagemUtils");
const { montarListaCampi } = require("../utils/listaUtils");

function tratarAluno(usuario, client, numero, texto) {

  //  // Opção de voltar para o menu anterior
  if (texto === "0" || texto === "voltar") {
    usuario.etapa = "nome";
    enviarComDigitando(client, numero, "Beleza! 😊\nAntes de começarmos, como posso te chamar?");
    return;
  }

  // Verifica o que o usuário digitou. Aceita somente: "1", "2", "sim", "não", "nao".
  // Se vier algo diferente, o bot repete o menu de opções.
  if (!["1", "2", "sim", "não", "nao"].includes(texto)) {
    enviarComDigitando(client, numero, "😕 Não entendi, por favor digite:\n1 - Sim\n2 - Não");
    return;
  }
  
  usuario.ehAluno = (texto === "1" || texto === "sim");//Converte a resposta do usuário em boolean: true (é aluno) false (não é aluno)
  usuario.etapa = "campus";//Define a próxima etapa - Listagem do Campus

  //Busca os campi no banco de dados e apresenta-os
  CampusModel.listarCampi((err, campi) => {
    //Tratamento de erro caso não consiga recuperar os dados no banco de dados
    if (err) {enviarComDigitando(client, numero, "❌ Erro ao buscar os campi.");return;}

    
    usuario.listaCampi = campi;//Salva a lista no estado do usuário
    const lista = montarListaCampi(campi); //Monta texto com a lista dos campi

    // Define a pergunta baseada no perfil (aluno vs não aluno):
    const pergunta = usuario.ehAluno
      ? "🏫 De qual *campus* você é?"
      : "🏫 De qual *campus* você deseja informações?";

    //Envia a mensagem final 
    enviarComDigitando(
      client,
      numero,
      `${pergunta}\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
  });
}

module.exports = { tratarAluno };*/


const CampusModel = require("../models/CampusModel");
const { enviarComDigitando } = require("../utils/mensagemUtils");
const { montarListaCampi } = require("../utils/listaUtils");

function tratarAluno(usuario, client, numero, textoOriginal) {
  const texto = textoOriginal.toLowerCase();

  // ===== Voltar =====
  if (texto === "0" || texto === "voltar") {
    usuario.etapa = "nome";
    enviarComDigitando(client, numero, "Beleza! 😊\nAntes de começarmos, como posso te chamar?");
    return;
  }

  // ===== Verifica se clicou nos botões =====
  const respostasValidas = ["1", "2", "sim", "não", "nao"];

  if (!respostasValidas.includes(texto)) {
    // Reenvia os botões
    client.sendMessageOptions(numero, {
      text: "😕 Não entendi, você é aluno(a) do IFSUDESTEMG?",
      footer: "Escolha uma opção:",
      buttons: [
        { buttonId: "sim", buttonText: { displayText: "Sim" }, type: 1 },
        { buttonId: "nao", buttonText: { displayText: "Não" }, type: 1 }
      ],
      headerType: 1
    });
    return;
  }

  // ===== Converte resposta =====
  usuario.ehAluno = (texto === "1" || texto === "sim");
  /*
  usuario.etapa = "campus";

  // ===== Buscar campi =====
  CampusModel.listarCampi((err, campi) => {
    if (err) {
      enviarComDigitando(client, numero, "❌ Erro ao buscar os campi.");
      return;
    }

    usuario.listaCampi = campi;
    const lista = montarListaCampi(campi);

    const pergunta = usuario.ehAluno
      ? "🏫 De qual *campus* você é?"
      : "🏫 De qual *campus* você deseja informações?";

    enviarComDigitando(
      client,
      numero,
      `${pergunta}\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
    );
  });
}*/
CampusModel.listarCampi((err, campi) => {
      if (err) {
            enviarComDigitando(client, numero, "❌ Erro ao buscar os campi.");
                  return;
                      }
                          usuario.etapa = "campus";      // só avança aqui, com os dados já prontos
                              usuario.listaCampi = campi;
                                  const lista = montarListaCampi(campi);
                                      const pergunta = usuario.ehAluno
                                            ? "🏫 De qual *campus* você é?"
                                                  : "🏫 De qual *campus* você deseja informações?";
                                                      enviarComDigitando(
                                                            client,
                                                                  numero,
                                                                        `${pergunta}\n\n${lista}\n\nDigite *voltar* ou *0* para retornar ao menu anterior.`
                                                                            );
                                                                            });
}

module.exports = { tratarAluno };
