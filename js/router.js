/**
 * Router - Roteador de perguntas do usuário
 * 
 * Responsável por processar perguntas e retornar respostas usando
 * o IntentRegistry e ProfileManager.
 */
ModuleLoader.define('Router', ['IntentRegistry', 'ProfileManager', 'TopicClassifier'], function(IntentRegistry, ProfileManager, TopicClassifier) {
  window.App = window.App || {};
  
  class Router {
    constructor() {
      this.threshold = 1.5; // Score mínimo para considerar match (REDUZIDO para aceitar topic matching)
    }

    /**
     * Detecta intents que correspondem ao texto
     * @param {string} textRaw - Texto bruto da pergunta
     * @returns {Array<Intent>} Array de intents matched
     */
    detectIntents(textRaw) {
      return IntentRegistry.detectIntents(textRaw, this.threshold);
    }

    /**
     * Processa pergunta e retorna resposta
     * @param {string} textRaw - Texto bruto da pergunta
     * @returns {string|null} Resposta ou null se não houver match
     */
    respond(textRaw) {
      try {
        // Obter perfil ativo
        const currentProfile = ProfileManager.getCurrent();
        
        if (!currentProfile) {
          console.error('[Router] Nenhum perfil ativo');
          console.log('[Router] ProfileManager:', App.ProfileManager);
          return "Erro: Nenhum perfil de paciente carregado.";
        }

        console.log('[Router] Processando pergunta:', textRaw);
        console.log('[Router] Perfil atual:', currentProfile.identificacao?.iniciais || currentProfile.nome_iniciais);
        
        // NOVO: Análise de tópicos para debug
        if (TopicClassifier && window.App.AppConfig?.debug) {
          const topics = TopicClassifier.classify(textRaw);
          if (topics.length > 0) {
            console.log('[Router] Tópicos detectados:', topics);
          }
        }
        
        // Usar IntentRegistry para processar
        const response = IntentRegistry.respond(textRaw, currentProfile);
        console.log('[Router] Resposta gerada:', response);
        
        return response;
      } catch (error) {
        console.error('[Router] Erro ao processar:', error);
        return `Erro interno: ${error.message}`;
      }
    }

    /**
     * Define o threshold mínimo de score
     * @param {number} value - Novo threshold
     */
    setThreshold(value) {
      this.threshold = value;
    }

    /**
     * Retorna estatísticas sobre intents registrados
     * @returns {Object}
     */
    getStats() {
      const intents = IntentRegistry.getAll();
      return {
        totalIntents: intents.length,
        intentIds: intents.map(i => i.id),
        threshold: this.threshold
      };
    }
  }

  // Criar instância global singleton
  const instance = new Router();
  window.App.Router = instance;
  
  return instance;
});
