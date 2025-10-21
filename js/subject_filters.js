ModuleLoader.define('Subject', ['NLP'], function(NLP) {
  window.App = window.App || {};
  const KINSHIP = [
    "filho","filhos","filha","filhas",
    "pai","mae","mãe","avo","avô","avó",
    "neto","neta","netos","netas",
    "marido","esposo","esposa","companheiro","companheira",
    "tio","tia","tios","tias",
    "sobrinho","sobrinha","sobrinhos","sobrinhas",
    "irmao","irmão","irma","irmã","irmaos","irmas",
    "cunhado","cunhada",
    "padrasto","madrasta","enteado","enteada",
    "crianca","criança","bebe","bebê"
  ];

  function pronounsForPatient() {
    const P = window.App.ProfileManager ? window.App.ProfileManager.getCurrent() : null;
    const base = [
      "voce","vc","c","ce","tu","ela","a paciente"
    ];
    
    // Se houver perfil carregado, adicionar iniciais
    if (P && P.nome_iniciais) {
      base.push(NLP.esc(P.nome_iniciais));
    }
    
    return base;
  }

  function refersToOtherSubject(textRaw) {
    const t = NLP.norm(textRaw);
    const kinRx = new RegExp("\\b" + NLP.any(KINSHIP) + "\\b");
    const possessive = /\b(seu|sua|meu|minha|do|da|dos|das|d[eo]?\s+meu|d[eo]?\s+minha)\b/;

    if (possessive.test(t) && kinRx.test(t)) return true;

    const key = /\b(idade|anos|endereco|endereço|residencia|reside|mora)\b/;
    if (NLP.nearWords(t, key, kinRx, 6)) return true;

    const qAgeKin = new RegExp("\\b" + NLP.any(["quantos anos","que idade","qual a idade"]) + "\\s+(?:o|a|os|as)?\\s*" + NLP.any(KINSHIP) + "\\b");
    const qWhereKin = new RegExp("\\b" + NLP.any(["onde mora","onde reside","qual endereco","qual endereço"]) + "\\s+(?:o|a|os|as)?\\s*" + NLP.any(KINSHIP) + "\\b");
    if (qAgeKin.test(t) || qWhereKin.test(t)) return true;

    return false;
  }

  const NEGATIVE = {
    notResidence(textRaw) {
      const t = NLP.norm(textRaw);
      if (/\b(email|e-mail|ip|url|site|pagina|página|perfil|handle|arroba)\b/.test(t)) return true;
      if (/\bcep|cpf|rg|cnpj\b/.test(t)) return true;
      return false;
    },
    notPatientAge(textRaw) {
      const t = NLP.norm(textRaw);
      return /\bidade\s+(minima|maxima|limite|permitida|do\s+app|do\s+cadastro)\b/.test(t);
    }
  };

  window.App.Subject = { refersToOtherSubject, pronounsForPatient, KINSHIP, NEGATIVE };
  
  return { refersToOtherSubject, pronounsForPatient, KINSHIP, NEGATIVE };
});
