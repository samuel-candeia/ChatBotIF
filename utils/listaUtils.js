function montarListaCampi(campi) {
  return campi.map((c, idx) => `${idx + 1}. ${c.nome}`).join("\n");
}

function montarListaServicos(servicos) {
  return servicos.map((c, idx) => `${idx + 1}. ${c.nome}`).join("\n");
}

function montarListaCursos(cursos) {
  return cursos.map((c, idx) => `${idx + 1}. ${c.nome}`).join("\n");
}

function montarListaCursosOfertados(cursos) {
  return cursos.map(s => `- ${s.nome}`).join("\n");
}

function montarListaModalidades(modalidades = []) {
  return modalidades.map((m, idx) => `${idx + 1}. ${m.nome}`).join("\n");
}


module.exports = {
  montarListaCampi,
  montarListaServicos,
  montarListaCursos,
  montarListaModalidades,
  montarListaCursosOfertados,
};
