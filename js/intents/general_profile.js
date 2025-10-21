/**
 * Intent: Perfil Geral do Paciente
 * 
 * Responde perguntas gerais sobre quem é o paciente, apresentação completa.
 * Exemplos: "quem é ela?", "me fala sobre essa pessoa", "conta quem é o paciente"
 */
ModuleLoader.define('intent:general_profile', ['IntentRegistry', 'NLP', 'Subject'], function(IntentRegistry, NLP, Subject) {

  IntentRegistry.register({
    id: "perfil_geral",
    topic: "PERFIL_GERAL", // Tópico para classificação semântica

    templates: [
      // Perguntas diretas sobre quem é
      ["quem e", "quem é", "quem ela e", "quem ela é", "quem ele e", "quem ele é"],
      ["conte sobre", "fale sobre", "me fala sobre", "me conta sobre"],
      ["apresente", "apresente o paciente", "apresente a paciente"],
      
      // Usando função para pronomes dinâmicos
      () => {
        const pronomes = Subject.pronounsForPatient();
        return new RegExp("\\bquem\\s+(?:e|é)\\s+(?:" + NLP.any(pronomes) + ")\\b");
      },
      () => {
        const pronomes = Subject.pronounsForPatient();
        return new RegExp("\\b(?:conte|fale|fala|conta)\\s+sobre\\s+(?:" + NLP.any(pronomes) + ")\\b");
      },
      
      // Padrões para "perfil" e "resumo"
      /\bperfil\s+(?:do|da|completo|geral)\b/,
      /\bresumo\s+(?:do|da|geral)\b/,
      /\binformacoes\s+(?:gerais|completas)\b/,
      /\bdados\s+(?:do|da)\s+paciente\b/
    ],

    shorties: [
      /\bquem\s*e\b/,
      /\bquem\s*é\b/,
      /\bperfil\b/,
      /\bresumo\b/,
      /\bapresente\b/,
      /\bhistoria\b/,
      /\bhistorico\b/
    ],

    negativeFilters: [
      'refersToOtherSubject' // Não responder se pergunta é sobre filho, mãe, etc.
    ],

    bonusRules: [
      {
        pattern: /\b(quem|perfil|resumo|conte|fale)\b/,
        score: 1
      },
      {
        pattern: /\bpaciente\b/,
        score: 0.5
      }
    ],

    // Função que gera a resposta
    answer: (profile) => {
      if (!profile) return "Perfil não carregado.";
      
      // Suporte para nova estrutura (v2.0) - retorna texto narrativo se existir
      if (profile.texto_narrativo) {
        return profile.texto_narrativo;
      }
      
      // Se não houver texto narrativo, gera um resumo estruturado
      const iniciais = profile.identificacao?.iniciais || profile.nome_iniciais || "Paciente";
      const idade = profile.identificacao?.idade || profile.idade;
      const genero = profile.identificacao?.genero || profile.genero;
      const naturalidade = profile.origem?.naturalidade?.estado || profile.naturalidade;
      const estadoCivil = profile.estado_civil?.status || profile.estado_civil;
      
      // Construir resumo
      let resumo = `${iniciais}`;
      
      if (idade) {
        resumo += `, ${idade} anos`;
      }
      
      if (genero) {
        resumo += `, ${genero}`;
      }
      
      if (naturalidade) {
        resumo += `, natural de ${naturalidade}`;
      }
      
      if (estadoCivil) {
        resumo += `, ${estadoCivil}`;
      }
      
      // Adicionar informação sobre filhos
      const totalFilhos = profile.familia?.total_filhos ?? profile.filhos_qtd;
      if (totalFilhos != null) {
        if (totalFilhos === 0) {
          resumo += ", sem filhos";
        } else {
          resumo += `, ${totalFilhos} filho${totalFilhos > 1 ? 's' : ''}`;
        }
      }
      
      // Adicionar residência
      if (profile.residencia_atual) {
        const loc = profile.residencia_atual.localizacao;
        if (loc?.bairro) {
          resumo += `. Reside no bairro ${loc.bairro}`;
        }
      } else if (profile.residencia_local) {
        resumo += `. Reside na ${profile.residencia_local}`;
      }
      
      resumo += ".";
      
      return resumo;
    }
  });

  return true;
});

