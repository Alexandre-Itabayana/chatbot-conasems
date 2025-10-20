(function (App) {
  const { NLP, Subject, PROFILE } = App;

  const TEMPLATES = [
    () => /\b(estado\s+civil|qual\s+o\s+estado\s+civil)\b/,
    () => /\be\s+casad[ao]?\b/,
    () => /\bcasad[ao]?\??\b/,
    () => /\bsolteir[ao]\b/,
    () => /\bviuv[ao]\b/,
    () => /\bdivorciad[ao]\b/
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
    
    if (/\bestado\s+civil\b/.test(t)) score += 1;

    return score;
    
  }

  function answer(){
    return PROFILE.estado_civil ? `${PROFILE.estado_civil}.` : "Estado civil não informado.";
  }

  App.Intents.push({ id: "estado_civil", match, answer });
})(window.App);
