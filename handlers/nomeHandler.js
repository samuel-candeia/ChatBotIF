const { enviarComDigitando } = require("../utils/mensagemUtils");

function tratarNome(usuario, client, numero, textoOriginal) {
  usuario.nome = textoOriginal;
  usuario.etapa = "aluno"; // Define a próxima etapa - Se o usuário é aluno ou não

  enviarComDigitando(
    client,
    numero,
    `Prazer, ${usuario.nome}! 😊\nVocê é aluno(a) do *IFSUDESTEMG*?\n\n1. Sim\n2. Não`,
  );
}

module.exports = { tratarNome };
