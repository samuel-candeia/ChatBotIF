const wppconnect = require("@wppconnect-team/wppconnect");
const botController = require("./controllers/botController");

wppconnect
  .create({
    session: "if-sudestemg-session",
    headless: false,
    qrTimeout: 0
  })
  .then((client) => start(client))
  .catch((error) => console.log(error));

function start(client) {
  console.log("✅ Bot iniciado");

  client.onMessage(async (message) => {
    
    // 1. IGNORA STATUS E GRUPOS (Evita o erro de log)
    if (message.isGroupMsg || message.from === 'status@broadcast') {
      return;
    }

    // 2. Ignora se não houver corpo de mensagem (evita erro com mídias)
    if (!message.body) return;
    
    // 3. Teste no console
    console.log("Mensagem recebida de:", message.from, "Conteúdo:", message.body);

    try {
      // 4. Chama o controller 
      await botController.processarMensagem(client, message);
    } catch (error) {
      console.error("Erro ao processar mensagem no Controller:", error);
    }
  });
}