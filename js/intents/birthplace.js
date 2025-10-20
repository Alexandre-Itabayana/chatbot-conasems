(function (App) {
  const { NLP, Subject, PROFILE } = App;

  const P = { pronomesPaciente: Subject.pronounsForPatient() };

  const TEMPLATES = [
    () => new RegExp("\\b" + NLP.any(["onde nasceu","nasceu onde","natural de onde","de onde e","de onde ela e","de onde ela é","de onde"]) + "\\b"),
    () => /\bnaturalidade\b/,
    () => /\bnasceu\s+na?\s+\w+/,
    () => new RegExp("\\b(?:" + NLP.any(P.pronomesPaciente) + "\\s+)?natural\s+de\\b"),
    () => new RegExp("\\b(?:" + NLP.any(P.pronomesPaciente) + "\\s+)?nasceu\\b")
  ];

  const SHORTIES = [
    /\bnatural de\b/,
    /\blocal de nascimento\b/,
    /\borigem\b/
  ];

  function negative(text) {
    const t = NLP.norm(text);
    if (Subject.refersToOtherSubject(t)) return true;
    return false;
  }

  function match(textRaw){
    const t = NLP.norm(textRaw);
    if (negative(t)) return 0;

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
    return PROFILE.naturalidade ? `Nasceu na ${PROFILE.naturalidade}.` : "Naturalidade não informada.";
  }

  App.Intents.push({ id: "naturalidade", match, answer });
})(window.App);
