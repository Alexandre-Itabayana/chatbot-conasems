/**
 * Intent: Estado Civil
 * 
 * Responde perguntas sobre o estado civil do paciente.
 * Exemplos: "qual o estado civil?", "é casada?", "solteira?"
 */
ModuleLoader.define('intent:marital_status', ['IntentRegistry', 'NLP', 'Subject'], function(IntentRegistry, NLP, Subject) {

  IntentRegistry.register({
    id: "estado_civil",
    topic: "ESTADO_CIVIL", // Tópico para classificação semântica

    templates: [
      /\b(estado\s+civil|qual\s+o\s+estado\s+civil)\b/,
      /\be\s+casad[ao]?\b/,
      /\bcasad[ao]?\??\b/,
      /\bsolteir[ao]\b/,
      /\bviuv[ao]\b/,
      /\bdivorciad[ao]\b/
    ],

    shorties: [],

    negativeFilters: [
      'refersToOtherSubject'
    ],

    bonusRules: [
      {
        pattern: /\bestado\s+civil\b/,
        score: 1
      }
    ],

    answer: (profile) => {
      if (!profile) return "Perfil não carregado.";
      
      // Suporte para nova estrutura (v2.0) e estrutura legada
      const estadoCivil = profile.estado_civil?.status || profile.estado_civil;
      
      if (!estadoCivil) return "Estado civil não informado.";
      return `${estadoCivil}.`;
    }
  });

  return true;
});
