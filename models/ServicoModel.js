const db = require("../config/database");

module.exports = {
  listarPorCampus: (campusId, callback) => {
    const sql = `
      SELECT s.id, s.nome 
      FROM servicos s
      INNER JOIN campusservicos cs ON cs.servicos_id = s.id
      WHERE cs.campus_id = ?
    `;
    db.query(sql, [campusId], callback);
  }
};
