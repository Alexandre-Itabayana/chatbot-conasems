/**
 * Intent Registry - Gerenciador centralizado de todos os intents
 * 
 * Responsável por registrar intents e fazer matching com o texto do usuário
 */
ModuleLoader.define('IntentRegistry', ['Intent'], function(Intent) {
  window.App = window.App || {};
  
  class IntentRegistry {
    constructor() {
      this.intents = [];
    }

    /**
     * Registra um novo intent
     * @param {Object} config - Configuração do intent (mesma do Intent constructor)
     */
    register(config) {
      const intent = new Intent(config);
      this.intents.push(intent);
      console.log(`[IntentRegistry] Intent registrado: ${config.id}`);
    }

    /**
     * Encontra todos os intents que correspondem ao texto
     * @param {string} textRaw - Texto bruto da pergunta
     * @param {number} threshold - Score mínimo para considerar match (padrão: 2)
     * @returns {Array<Object>} Array de intents ordenados por score
     */
    detectIntents(textRaw, threshold = 2) {
      const matches = this.intents
        .map(intent => ({
          intent: intent,
          score: intent.match(textRaw) || 0
        }))
        .filter(x => x.score >= threshold)
        .sort((a, b) => b.score - a.score);

      return matches.map(x => x.intent);
    }

    /**
     * Processa o texto e retorna resposta combinada de todos os intents matched
     * @param {string} textRaw - Texto bruto da pergunta
     * @param {Object} currentProfile - Perfil atual do paciente
     * @returns {string|null} Resposta combinada ou null se não houver match
     */
    respond(textRaw, currentProfile) {
      const matchedIntents = this.detectIntents(textRaw);
      
      if (!matchedIntents.length) {
        return null;
      }

      const answers = matchedIntents
        .map(intent => intent.answer(currentProfile))
        .filter(Boolean);

      if (!answers.length) {
        return null;
      }

      return answers.join(" ");
    }

    /**
     * Retorna lista de todos os intents registrados
     * @returns {Array<Intent>}
     */
    getAll() {
      return this.intents;
    }

    /**
     * Limpa todos os intents (útil para testes)
     */
    clear() {
      this.intents = [];
    }
  }

  // Criar instância global singleton
  const instance = new IntentRegistry();
  window.App.IntentRegistry = instance;
  
  return instance;
});

