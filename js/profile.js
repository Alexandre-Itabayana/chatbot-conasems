(function (App) {
  App.PROFILE = {
    nome_iniciais: "V.M.S.",
    genero: "mulher",
    idade: 59,
    naturalidade: "Bahia",
    chegada_sp_anos: 40,
    estado_civil: "casada",
    filhos_qtd: 3,
    residencia_tipo: "casa alugada",
    residencia_local: "comunidade São Remo",
    mora_com: "marido, a filha do meio e o neto de 10 anos",
    filhos: [
      { ordem: "mais velho", idade: 18 },
      { ordem: "do meio", idade: 15 },
      { ordem: "mais novo", idade: 10 }
    ],
    texto_base:
      "Paciente V.M.S., com 59 anos, mulher, nasceu na Bahia, mas chegou a São Paulo há 40 anos, onde se casou e criou seus 3 filhos. " +
      "Reside em casa alugada na comunidade São Remo, junto com seu marido, a filha “do meio” e o neto de 10 anos."
  };
})(window.App);
