ModuleLoader.define('NLP', [], function() {
  const norm = (s) => (s || "")
    .toLowerCase()
    .normalize("NFD").replace(/\p{Diacritic}/gu, "")
    .replace(/[?!.,;:()[\]{}"""'']/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\bvc\b/g, "voce")
    .replace(/\bvo[cç]e(s)?\b/g, "voce$1")
    .replace(/\bceis\b/g, "voceses")
    .replace(/\bc[eê]\b/g, "ce")
    .replace(/\bqnts?\b/g, "quantos")
    .replace(/\bqts?\b/g, "quantos")
    .replace(/\bqtos?\b/g, "quantos")
    .replace(/\bqnt\b/g, "quanto")
    .replace(/\bq\b/g, "que")
    .replace(/\bt[aá]\b/g, "ta")
    .replace(/\best[aá]\b/g, "esta")
    .replace(/\bten[sx]\b/g, "tens")
    .replace(/\baninh?os?\b/g, "anos")
    .replace(/\btu ta\b/g, "tu esta");

  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\//g, "\\/");
  const any = (arr) => "(?:" + arr.map(esc).join("|") + ")";

  function nearWords(text, rxA, rxB, windowSize) {
    const words = text.split(" ");
    for (let i = 0; i < words.length; i++) {
      if (rxA.test(words[i])) {
        for (let j = Math.max(0, i - windowSize); j <= Math.min(words.length - 1, i + windowSize); j++) {
          if (rxB.test(words[j])) return true;
        }
      }
    }
    return false;
  }

  // Expor também no namespace App para compatibilidade
  window.App = window.App || {};
  window.App.NLP = { norm, esc, any, nearWords };

  return { norm, esc, any, nearWords };
});
