(function (App) {
  const LIMIAR = 2;

  function detectIntents(textRaw) {
    const list = (App.Intents || [])
      .map(it => ({ it, score: it.match(textRaw) || 0 }))
      .filter(x => x.score >= LIMIAR)
      .sort((a, b) => b.score - a.score);
    return list.map(x => x.it);
  }

  function respond(textRaw) {
    const intents = detectIntents(textRaw);
    if (!intents.length) return null;
    const parts = intents.map(i => i.answer()).filter(Boolean);
    if (!parts.length) return null;
    return parts.join(" ");
  }

  App.Router = { detectIntents, respond };
})(window.App);
