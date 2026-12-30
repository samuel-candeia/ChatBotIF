function enviarComDigitando(client, numero, mensagem) {
  client.startTyping(numero);

  setTimeout(() => {
    client.stopTyping(numero);
    client.sendText(numero, mensagem);
  }, 1000);
}

module.exports = { enviarComDigitando };
