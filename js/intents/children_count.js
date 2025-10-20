(function (App) {
  const { NLP, Subject, PROFILE } = App;

  const TEMPLATES = [
    () => new RegExp("\\b" + NLP.any(["tem filhos","possui filhos","ha filhos","há filhos"]) + "\\b"),
    () => /\bquantos\s+filhos\b/,
    () => /\bnumero\s+de\s+filhos\b/,
    () => /\bqtd\s+de\s+filhos\b/,
    () => /\bfilhos\?\b/,
    () => /\btem\s+quantos\s+filhos\b/
  ];

  const SHORTIES = [];

  function match(textRaw){
    const t = NLP.norm(textRaw);
    if (Subject.refersToOtherSubject(t)) return 0;

    let score = 0;
    for (const build of TEMPLATES) {
      const rx = typeof build === 'function' ? build() : build;
      if (rx && rx.test && rx.test(t)) score += 2;
    }
    for (const rx0 of SHORTIES) {
      const rx = typeof rx0 === 'function' ? rx0() : rx0;
      if (rx && rx.test && rx.test(t)) score += 1;
    }
    
    return score;
    
  }

  function answer(){
    if (PROFILE.filhos_qtd == null) return "Não informado.";
    if (PROFILE.filhos_qtd === 0) return "Não tem filhos.";
    return `${PROFILE.filhos_qtd} filhos.`;
  }

  App.Intents.push({ id: "filhos_qtd", match, answer });
})(window.App);
