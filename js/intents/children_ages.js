/**
 * Intent: Idades dos Filhos
 * 
 * Responde perguntas sobre as idades dos filhos do paciente.
 * Exemplos: "idade dos filhos?", "quantos anos têm os filhos?", "idade do neto?"
 */
ModuleLoader.define('intent:children_ages', ['IntentRegistry', 'NLP', 'Subject'], function(IntentRegistry, NLP, Subject) {

  IntentRegistry.register({
    id: "idade_filhos",
    topic: "FILHOS", // Tópico para classificação semântica

    templates: [
      ["idade dos filhos", "idades dos filhos", "qual a idade dos filhos"],
      ["quantos anos tem os filhos", "quantos anos têm os filhos"],
      ["filho tem quantos anos", "filhos tem quantos anos"],
      ["idade do filho", "idade da filha"],
      ["idade do neto", "idade da neta"]
    ],

    shorties: [],

    // Este intent REQUER menção a familiares, então não usa o filtro padrão
    negativeFilters: [],

    answer: (profile) => {
      if (!profile) return "Perfil não carregado.";
      
      // Suporte para nova estrutura (v2.0) e estrutura legada
      const filhos = profile.familia?.filhos || profile.filhos || [];
      
      if (!Array.isArray(filhos) || !filhos.length) {
        return "Informação sobre os filhos não disponível.";
      }
      
      const conhecidos = filhos.filter(f => typeof f.idade === "number");
      if (!conhecidos.length) {
        return "As idades dos filhos não foram informadas.";
      }
      
      // Mapear posição para descrição
      const getOrdem = (f) => {
        if (f.ordem) return f.ordem; // estrutura legada
        if (f.posicao === 1) return "mais velho";
        if (f.posicao === filhos.length) return "mais novo";
        return `${f.posicao}º`;
      };
      
      const parts = conhecidos.map(f => `${getOrdem(f)}: ${f.idade} anos`);
      return `Idades dos filhos: ${parts.join("; ")}.`;
    }
  });

  return true;
});
