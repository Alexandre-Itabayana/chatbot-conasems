/**
 * Intent: Quantidade de Filhos
 * 
 * Responde perguntas sobre quantos filhos o paciente tem.
 * Exemplos: "tem filhos?", "quantos filhos?", "tem quantos filhos?"
 */
ModuleLoader.define('intent:children_count', ['IntentRegistry', 'NLP', 'Subject'], function(IntentRegistry, NLP, Subject) {

  IntentRegistry.register({
    id: "filhos_qtd",
    topic: "FILHOS", // Tópico para classificação semântica

    templates: [
      ["tem filhos", "possui filhos", "ha filhos", "há filhos"],
      /\bquantos\s+filhos\b/,
      /\bnumero\s+de\s+filhos\b/,
      /\bqtd\s+de\s+filhos\b/,
      /\bfilhos\?\b/,
      /\btem\s+quantos\s+filhos\b/
    ],

    shorties: [],

    negativeFilters: [
      'refersToOtherSubject'
    ],

    answer: (profile) => {
      if (!profile) return "Perfil não carregado.";
      
      // Suporte para nova estrutura (v2.0) e estrutura legada
      const totalFilhos = profile.familia?.total_filhos ?? profile.filhos_qtd;
      
      if (totalFilhos == null) return "Não informado.";
      if (totalFilhos === 0) return "Não tem filhos.";
      return `${totalFilhos} filhos.`;
    }
  });

  return true;
});
