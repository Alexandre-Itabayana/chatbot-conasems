(function (App) {
  const { NLP, Subject, PROFILE } = App;

  const TEMPLATES = [
    () => new RegExp("\\b" + NLP.any(["onde mora","onde reside","reside onde","mora onde"]) + "\\b"),
    () => new RegExp("\\b" + NLP.any(["qual endereco","qual endereço"]) + "\\b"),
    () => /\bresidencia\b/
  ];

  const SHORTIES = [];

  function match(textRaw){
    const t = NLP.norm(textRaw);
    if (Subject.refersToOtherSubject(t)) return 0;
    if (Subject.NEGATIVE.notResidence(t)) return 0;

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
    if (!PROFILE.residencia_tipo && !PROFILE.residencia_local) return "Residência não informada.";
    if (PROFILE.residencia_tipo && PROFILE.residencia_local)
      return `Reside em ${PROFILE.residencia_tipo} na ${PROFILE.residencia_local}.`;
    if (PROFILE.residencia_local) return `Reside na ${PROFILE.residencia_local}.`;
    return `Reside em ${PROFILE.residencia_tipo}.`;
  }

  App.Intents.push({ id: "residencia", match, answer });
})(window.App);
