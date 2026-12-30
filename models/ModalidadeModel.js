const db = require("../config/database");

module.exports = {
  // Lista as modalidades que existem (têm cursos) em um determinado campus
  listarModalidadesPorCampus(campus_id, callback) {
    const sql = `SELECT DISTINCT m.id, m.nome
                 FROM modalidades m
                 INNER JOIN cursos c ON c.modalidade_id = m.id
                 WHERE c.campus_id = ?
                 ORDER BY m.id
    `;
    db.query(sql, [campus_id], (err, results) => {
      if (err) return callback(err);
      callback(null, results);
    });
  },
  // Lista todas modalidades de cursos
  listarModalidades(campus_id, callback) {
    const sql = `SELECT id, nome FROM modalidades ORDER BY id`;
    db.query(sql, [campus_id], (err, results) => {
      if (err) return callback(err);
      callback(null, results);
    });
  }
};