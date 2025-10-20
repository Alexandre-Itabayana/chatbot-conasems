(function (App) {
  const { NLP, Subject, PROFILE } = App;

  const TEMPLATES = [
    () => new RegExp("\\b" + NLP.any(["idade dos filhos","idades dos filhos","qual a idade dos filhos"]) + "\\b"),
    () => new RegExp("\\b" + NLP.any(["quantos anos (tem|têm) os filhos","filho(s)? tem quantos anos","idade do filho","idade da filha"]) + "\\b"),
    () => new RegExp("\\b" + NLP.any(["idade do neto","idade da neta"]) + "\\b")
  ];

  const SHORTIES = [];

  function match(textRaw){
    const t = NLP.norm(textRaw);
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
    
    const requiresKin = /\b(filho|filhos|filha|filhas|neto|neta|netos|netas)\b/;
    if (!requiresKin.test(t)) return 0;
  }

  function answer(){
    const filhos = Array.isArray(PROFILE.filhos) ? PROFILE.filhos : [];
    if (!filhos.length) return "Informação sobre os filhos não disponível.";
    const conhecidos = filhos.filter(f => typeof f.idade === "number");
    if (!conhecidos.length) return "As idades dos filhos não foram informadas.";
    const parts = conhecidos.map(f => `${f.ordem}: ${f.idade} anos`);
    return `Idades dos filhos: ${parts.join("; ")}.`;
  }

  App.Intents.push({ id: "idade_filhos", match, answer });
})(window.App);
