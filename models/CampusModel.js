const db = require("../config/database");

module.exports = {
  listarCampi: (callback) => {
    const sql = "SELECT id, nome FROM campus ORDER BY nome";
    db.query(sql, callback);
  },

  buscarPorNome: (nome, callback) => {
    const sql = "SELECT * FROM campus WHERE nome = ?";
    db.query(sql, [nome], callback);
  }
};
