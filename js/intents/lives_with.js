(function (App) {
  const { NLP, Subject, PROFILE } = App;

  const TEMPLATES = [
    () => new RegExp("\\b" + NLP.any(["mora com quem","com quem mora","quem mora com ela","com quem reside"]) + "\\b"),
    () => /\bcom quem\s+(?:reside|mora)\b/,
    () => /\bcompanhi(a|o)\b/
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
    return PROFILE.mora_com ? `Mora com ${PROFILE.mora_com}.` : "Composição familiar não informada.";
  }

  App.Intents.push({ id: "mora_com", match, answer });
})(window.App);
