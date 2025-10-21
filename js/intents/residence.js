/**
 * Intent: Residência
 * 
 * Responde perguntas sobre onde o paciente mora.
 * Exemplos: "onde mora?", "onde reside?", "qual o endereço?"
 */
ModuleLoader.define('intent:residence', ['IntentRegistry', 'NLP', 'Subject'], function(IntentRegistry, NLP, Subject) {

  IntentRegistry.register({
    id: "residencia",
    topic: "RESIDENCIA", // Tópico para classificação semântica

    templates: [
      ["onde mora", "onde reside", "reside onde", "mora onde"],
      ["qual endereco", "qual endereço"],
      /\bresidencia\b/
    ],

    shorties: [],

    negativeFilters: [
      'refersToOtherSubject',
      'notResidence'
    ],

    answer: (profile) => {
      if (!profile) return "Perfil não carregado.";
      
      // Suporte para nova estrutura (v2.0)
      if (profile.residencia_atual) {
        const res = profile.residencia_atual;
        const tipo = res.tipo_imovel;
        const situacao = res.situacao_propriedade;
        const loc = res.localizacao;
        
        const tipoCompleto = situacao ? `${tipo} ${situacao}` : tipo;
        
        if (loc?.tipo_area && loc?.bairro) {
          return `Reside em ${tipoCompleto} na ${loc.tipo_area} ${loc.bairro}.`;
        } else if (loc?.bairro) {
          return `Reside em ${tipoCompleto} no bairro ${loc.bairro}.`;
        }
        return `Reside em ${tipoCompleto}.`;
      }
      
      // Suporte estrutura legada
      if (!profile.residencia_tipo && !profile.residencia_local) {
        return "Residência não informada.";
      }
      if (profile.residencia_tipo && profile.residencia_local) {
        return `Reside em ${profile.residencia_tipo} na ${profile.residencia_local}.`;
      }
      if (profile.residencia_local) {
        return `Reside na ${profile.residencia_local}.`;
      }
      return `Reside em ${profile.residencia_tipo}.`;
    }
  });

  return true;
});
