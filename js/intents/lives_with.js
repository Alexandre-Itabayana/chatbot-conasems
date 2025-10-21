/**
 * Intent: Com Quem Mora
 * 
 * Responde perguntas sobre a composição familiar/com quem o paciente mora.
 * Exemplos: "mora com quem?", "com quem mora?", "quem mora junto?"
 */
ModuleLoader.define('intent:lives_with', ['IntentRegistry', 'NLP', 'Subject'], function(IntentRegistry, NLP, Subject) {

  IntentRegistry.register({
    id: "mora_com",
    topic: "COMPOSICAO_FAMILIAR", // Tópico para classificação semântica

    templates: [
      ["mora com quem", "com quem mora", "quem mora com ela", "com quem reside"],
      /\bcom quem\s+(?:reside|mora)\b/,
      /\bcompanhi(a|o)\b/
    ],

    shorties: [],

    negativeFilters: [
      'refersToOtherSubject'
    ],

    answer: (profile) => {
      if (!profile) return "Perfil não carregado.";
      
      // Suporte para nova estrutura (v2.0)
      if (profile.composicao_domiciliar && Array.isArray(profile.composicao_domiciliar)) {
        const moradores = profile.composicao_domiciliar
          .filter(m => m.relacao !== 'paciente')
          .map(m => {
            if (m.relacao && m.identificacao) {
              return `${m.relacao} (${m.identificacao})`;
            }
            return m.relacao || m.identificacao;
          });
        
        if (moradores.length === 0) {
          return "Mora sozinho(a).";
        }
        
        return `Mora com ${moradores.join(", ")}.`;
      }
      
      // Suporte estrutura legada
      if (!profile.mora_com) return "Composição familiar não informada.";
      return `Mora com ${profile.mora_com}.`;
    }
  });

  return true;
});
