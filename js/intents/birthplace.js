/**
 * Intent: Naturalidade/Local de Nascimento
 * 
 * Responde perguntas sobre onde o paciente nasceu.
 * Exemplos: "natural de onde?", "onde nasceu?", "nasceu na Bahia?"
 */
ModuleLoader.define('intent:birthplace', ['IntentRegistry', 'NLP', 'Subject'], function(IntentRegistry, NLP, Subject) {

  IntentRegistry.register({
    id: "naturalidade",
    topic: "NATURALIDADE", // Tópico para classificação semântica

    templates: [
      ["onde nasceu", "nasceu onde", "natural de onde", "de onde e", "de onde ela e", "de onde ela é", "de onde"],
      /\bnaturalidade\b/,
      /\bnasceu\s+na?\s+\w+/,
      () => {
        const pronomes = Subject.pronounsForPatient();
        return new RegExp("\\b(?:" + NLP.any(pronomes) + "\\s+)?natural\s+de\\b");
      },
      () => {
        const pronomes = Subject.pronounsForPatient();
        return new RegExp("\\b(?:" + NLP.any(pronomes) + "\\s+)?nasceu\\b");
      }
    ],

    shorties: [
      /\bnatural de\b/,
      /\blocal de nascimento\b/,
      /\borigem\b/
    ],

    negativeFilters: [
      'refersToOtherSubject'
    ],

    answer: (profile) => {
      if (!profile) return "Perfil não carregado.";
      
      // Suporte para nova estrutura (v2.0) e estrutura legada
      const naturalidade = profile.origem?.naturalidade?.estado || profile.naturalidade;
      
      if (!naturalidade) return "Naturalidade não informada.";
      return `Nasceu na ${naturalidade}.`;
    }
  });

  return true;
});
