/**
 * Intent: Idade do Paciente
 * 
 * Responde perguntas sobre a idade do paciente.
 * Exemplos: "quantos anos tem?", "qual a idade?", "que idade ela tem?"
 */
ModuleLoader.define('intent:age', ['IntentRegistry', 'NLP', 'Subject'], function(IntentRegistry, NLP, Subject) {
  
  // Configuração declarativa do intent
  IntentRegistry.register({
    id: "idade",
    topic: "IDADE", // Tópico para classificação semântica

    // Padrões principais que garantem um match forte (score +2)
    templates: [
      // Usando arrays de strings - serão convertidos automaticamente para regex com NLP.any()
      ["quantos anos", "quantos anos de idade"],
      ["qual e a idade", "qual a idade", "qual é a idade"],
      
      // Patterns mais complexos usando função (para gerar regex dinâmico)
      () => {
        const pronomes = Subject.pronounsForPatient();
        return new RegExp("\\b" + NLP.any(["quantos anos", "quantos anos de idade"]) + 
                         "\\s+(?:" + NLP.any(pronomes) + "\\s+)?(?:tem|tens)\\b");
      },
      () => {
        const pronomes = Subject.pronounsForPatient();
        return new RegExp("\\bque\\s+" + NLP.any(["idade", "anos"]) + 
                         "\\s+(?:" + NLP.any(pronomes) + "\\s+)?(?:tem|tens)\\b");
      },
      () => {
        const pronomes = Subject.pronounsForPatient();
        return new RegExp("\\b(?:" + NLP.any(pronomes) + "\\s+)?tem\\s+" + 
                         NLP.any(["quantos", "quanto"]) + "\\s+anos\\b");
      },
      () => {
        const pronomes = Subject.pronounsForPatient();
        const estarCom = ["esta com", "ta com", "estou com", "to com", "tamos com", "estamos com"];
        return new RegExp("\\b(?:" + NLP.any(pronomes) + "\\s+)?" + 
                         NLP.any(estarCom) + "\\s+" + NLP.any(["quantos", "quanto"]) + "\\s+anos\\b");
      },
      () => {
        const fazer = ["faz", "fez", "fara", "vai fazer", "completa", "completou", "completando", "completara"];
        return new RegExp("\\b(?:" + NLP.any(fazer) + ")\\s+" + 
                         NLP.any(["quantos", "quanto"]) + "\\s+anos\\b");
      },
      
      // Patterns diretos (RegExp)
      /\bidade\s+d[oa]\s+paciente\b/,
      /\bquantos\s+anos\s+tem\s+(?:a\s+)?paciente\b/,
      /\bqual\s+a?\s+idade\s+que\s+(?:ele|ela|voce|tu)\s+tem\b/
    ],

    // Padrões curtos/alternativos (score +1)
    shorties: [
      /\bq(u)?e?\s*idade\b/,
      /\bidade\s*?\?\b/,
      /\banos\s*?\?\b/,
      /\bidade\s+atual\b/,
      /\bidade\s+agora\b/,
      /\bta\s+com\s+q(u)?ant(os)?\s*anos\b/,
      /\bqts\s*anos\b/,
      /\bqnts\s*anos\b/,
      /\bqtos\s*anos\b/,
      /\bidade\s+dela\b/,
      /\bidade\s+dele\b/,
      /\bidade\s+por\s+favor\b/,
      /\bme\s+fala\s+a?\s*idade\b/,
      /\bfala\s+a?\s*idade\b/,
      /\bconta\s+a?\s*idade\b/
    ],

    // Filtros negativos que invalidam o intent
    negativeFilters: [
      'refersToOtherSubject',  // Não responder se pergunta é sobre filho, mãe, etc.
      'notPatientAge'          // Não responder se é sobre idade mínima, máxima, etc.
    ],

    // Regras de bônus para aumentar o score em casos específicos
    bonusRules: [
      {
        pattern: /\bidade\b/,
        score: 1,
        condition: (text) => /\b(qual|que|tem|tens|esta|ta|agora|hoje)\b/.test(text)
      },
      {
        pattern: /\banos\b/,
        score: 1,
        condition: (text) => /\b(quantos|tem|tens|esta|ta|faz|fez|vai\s+fazer)\b/.test(text)
      }
    ],

    // Função que gera a resposta
    answer: (profile) => {
      if (!profile) return "Perfil não carregado.";
      
      // Suporte para nova estrutura (v2.0) e estrutura legada
      const idade = profile.identificacao?.idade || profile.idade;
      
      if (idade == null) return "Idade não informada.";
      return `${idade} anos.`;
    }
  });

  return true; // Intent registrado
});
