(function (App) {
  const { NLP, Subject, PROFILE } = App;

  const P = {
    pronomesPaciente: Subject.pronounsForPatient(),
    idadePal: ["idade","anos"],
    quantos: ["quantos","quanto"],
    estarCom: ["esta com","ta com","estou com","to com","tamos com","estamos com","tamos","to","ta","tô","tá"],
    fazer: ["faz","fez","fara","vai fazer","completa","completou","completando","completara"],
    hoje: ["agora","hoje","atual","atualmente","nesse momento"]
  };

  const TEMPLATES = [
    () => new RegExp("\\b" + NLP.any(["quantos anos","quantos anos de idade"]) + "\\s+(?:" + NLP.any(P.pronomesPaciente) + "\\s+)?(?:tem|tens)\\b"),
    () => new RegExp("\\b(?:qual\\s+(?:e\\s+)?a\\s+|qual\\s+e\\s+sua\\s+)?" + NLP.any(P.idadePal) + "\\s*(?:" + NLP.any(P.pronomesPaciente) + ")?\\b"),
    () => new RegExp("\\bque\\s+" + NLP.any(P.idadePal) + "\\s+(?:" + NLP.any(P.pronomesPaciente) + "\\s+)?(?:tem|tens)\\b"),
    () => new RegExp("\\b(?:" + NLP.any(P.pronomesPaciente) + "\\s+)?tem\\s+" + NLP.any(P.quantos) + "\\s+anos\\b"),
    () => new RegExp("\\b(?:" + NLP.any(P.pronomesPaciente) + "\\s+)?" + NLP.any(P.estarCom) + "\\s+" + NLP.any(P.quantos) + "\\s+anos\\b"),
    () => new RegExp("\\b(?:qual\\s+(?:e\\s+)?a\\s+)?" + NLP.any(P.idadePal) + "(?:\\s+" + NLP.any(P.hoje) + ")?\\b"),
    () => /\bidade\b/,
    () => /\banos\b/,
    () => new RegExp("\\b(?:" + NLP.any(P.fazer) + ")\\s+" + NLP.any(P.quantos) + "\\s+anos\\b"),
    () => new RegExp("\\b(?:" + NLP.any(P.pronomesPaciente) + "\\s+)?faz\\s+" + NLP.any(P.quantos) + "\\s+anos(?:\\s+" + NLP.any(P.hoje) + ")?\\b"),
    () => /\bidade\s+d[oa]\s+paciente\b/,
    () => new RegExp("\\bquantos\\s+anos\\s+tem\\s+(?:a\\s+)?paciente\\b"),
    () => /\bqual\s+a?\s+idade\s+que\s+(?:ele|ela|voce|tu)\s+tem\b/
  ];

  const SHORTIES = [
    /\bq(u)?e?\s*idade\b/, /\bidade\s*?\?\b/, /\banos\s*?\?\b/,
    /\bidade\s+atual\b/, /\bidade\s+agora\b/,
    /\bta\s+com\s+q(u)?ant(os)?\s*anos\b/,
    /\bqts\s*anos\b/, /\bqnts\s*anos\b/, /\bqtos\s*anos\b/,
    /\bidade\s+dela\b/, /\bidade\s+dele\b/,
    /\bidade\s+por\s+favor\b/, /\bme\s+fala\s+a?\s*idade\b/,
    /\bfala\s+a?\s*idade\b/, /\bconta\s+a?\s*idade\b/
  ];

  function match(textRaw){
    const t = NLP.norm(textRaw);
    if (Subject.refersToOtherSubject(t)) return 0;
    if (Subject.NEGATIVE.notPatientAge(t)) return 0;

    let score = 0;
    for (const build of TEMPLATES) {
      const rx = typeof build === 'function' ? build() : build;
      if (rx && rx.test && rx.test(t)) score += 2;
    }
    for (const rx0 of SHORTIES) {
      const rx = typeof rx0 === 'function' ? rx0() : rx0;
      if (rx && rx.test && rx.test(t)) score += 1;
    }
    
    if (/\bidade\b/.test(t) && /\b(qual|que|tem|tens|esta|ta|agora|hoje)\b/.test(t)) score += 1;
    if (/\banos\b/.test(t) && /\b(quantos|tem|tens|esta|ta|faz|fez|vai\s+fazer)\b/.test(t)) score += 1;

    return score;
    
  }

  function answer(){ return PROFILE.idade != null ? `${PROFILE.idade} anos.` : "Não informado."; }

  App.Intents = App.Intents || [];
  App.Intents.push({ id: "idade", match, answer });
})(window.App);
