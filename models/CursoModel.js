const db = require("../config/database");

module.exports = {
  // Lista cursos de um campus
  listarCursosPorCampus(campus_id, callback) {
    const sql = `SELECT c.id, c.nome, m.nome AS modalidade 
                 FROM cursos c 
                 INNER JOIN modalidades m ON m.id = c.modalidade_id
                 WHERE c.campus_id = ?
                 ORDER BY c.id`;
    db.query(sql, [campus_id], (err, results) => {
      if (err) return callback(err);
      callback(null, results);
    });
  },

  // Lista cursos por campus e modalidade
  listarCursosPorCampusEModalidade(campus_id, modalidade_id, callback) {
    const sql = `SELECT c.id, c.nome, m.nome AS modalidade
                  FROM cursos c
                  INNER JOIN modalidades m ON m.id = c.modalidade_id
                  WHERE c.campus_id = ? AND c.modalidade_id = ?
                  ORDER BY c.id`;
    db.query(sql, [campus_id, modalidade_id], (err, results) => {
      if (err) return callback(err);
      callback(null, results);
    });
  }
};