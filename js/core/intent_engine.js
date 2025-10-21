/**
 * Intent Engine - Motor genérico para processamento de intents
 * 
 * Esta classe elimina duplicação de código, extraindo a lógica comum
 * de matching e scoring que estava repetida em todos os intents.
 */
ModuleLoader.define('Intent', ['NLP', 'Subject', 'TopicClassifier'], function(NLP, Subject, TopicClassifier) {
  window.App = window.App || {};

  /**
   * Classe Intent - Representa uma intenção/pergunta que o chatbot pode responder
   */
  class Intent {
    /**
     * @param {Object} config - Configuração do intent
     * @param {string} config.id - Identificador único do intent
     * @param {string} config.topic - Tópico principal (ex: 'IDADE', 'RESIDENCIA')
     * @param {Array} config.templates - Array de padrões principais (score +2)
     * @param {Array} config.shorties - Array de padrões curtos/alternativos (score +1)
     * @param {Array} config.negativeFilters - Filtros que invalidam o intent
     * @param {Array} config.bonusRules - Regras de bônus de pontuação
     * @param {Function} config.answer - Função que retorna a resposta
     */
    constructor(config) {
      this.id = config.id;
      this.topic = config.topic || null; // Tópico para classificação semântica
      this.templates = config.templates || [];
      this.shorties = config.shorties || [];
      this.negativeFilters = config.negativeFilters || [];
      this.bonusRules = config.bonusRules || [];
      this.answerFn = config.answer;

      // Compilar regex patterns uma vez no construtor
      this._compilePatterns();
    }

    /**
     * Compila os patterns para RegExp se necessário
     * @private
     */
    _compilePatterns() {
      // Mantém os templates originais, compila sob demanda durante o match
      this.compiledTemplates = this.templates.map(t => {
        if (typeof t === 'function') return t; // Já é função, retorna dinâmico
        if (t instanceof RegExp) return t; // Já é regex, retorna direto
        if (Array.isArray(t)) {
          // Se for array de strings, cria função que gera regex (avaliado dinamicamente)
          return () => new RegExp("\\b" + NLP.any(t) + "\\b");
        }
        return t;
      });

      this.compiledShorties = this.shorties.map(s => {
        if (typeof s === 'function') return s;
        if (s instanceof RegExp) return s;
        return s;
      });

      this.compiledBonusRules = this.bonusRules.map(rule => {
        if (typeof rule.pattern === 'function') return rule;
        if (rule.pattern instanceof RegExp) return rule;
        return rule;
      });
    }

    /**
     * Avalia se o texto corresponde a este intent e retorna score
     * @param {string} textRaw - Texto bruto da pergunta
     * @returns {number} Score de correspondência (0 = não corresponde)
     */
    match(textRaw) {
      const t = NLP.norm(textRaw);

      // Aplicar filtros negativos
      if (this._shouldReject(t, textRaw)) {
        return 0;
      }

      let score = 0;

      // NOVO: Bonus por topic matching semântico
      if (this.topic && TopicClassifier) {
        const topicMatch = TopicClassifier.classify(textRaw)
          .find(tm => tm.topic === this.topic);
        
        if (topicMatch) {
          // Adiciona score baseado na confiança do tópico
          if (topicMatch.confidence === 'alta') {
            score += 2.5;
          } else if (topicMatch.confidence === 'média') {
            score += 1.5;
          } else if (topicMatch.confidence === 'baixa') {
            score += 0.5;
          }
        }
      }

      // Processar templates (score +2 cada)
      for (const build of this.compiledTemplates) {
        const rx = typeof build === 'function' ? build() : build;
        if (rx && rx.test && rx.test(t)) {
          score += 2;
        }
      }

      // Processar shorties (score +1 cada)
      for (const rx0 of this.compiledShorties) {
        const rx = typeof rx0 === 'function' ? rx0() : rx0;
        if (rx && rx.test && rx.test(t)) {
          score += 1;
        }
      }

      // Aplicar regras de bônus
      score += this._applyBonusRules(t);

      return score;
    }

    /**
     * Verifica se o texto deve ser rejeitado baseado em filtros negativos
     * @private
     */
    _shouldReject(normalizedText, rawText) {
      for (const filterName of this.negativeFilters) {
        if (filterName === 'refersToOtherSubject') {
          if (Subject.refersToOtherSubject(rawText)) return true;
        } else if (filterName === 'notPatientAge') {
          if (Subject.NEGATIVE.notPatientAge(rawText)) return true;
        } else if (filterName === 'notResidence') {
          if (Subject.NEGATIVE.notResidence(rawText)) return true;
        }
      }
      return false;
    }

    /**
     * Aplica regras de bônus de pontuação
     * @private
     */
    _applyBonusRules(normalizedText) {
      let bonusScore = 0;
      for (const rule of this.compiledBonusRules) {
        const pattern = typeof rule.pattern === 'function' ? rule.pattern() : rule.pattern;
        if (pattern && pattern.test && pattern.test(normalizedText)) {
          bonusScore += rule.score || 1;
        }
      }
      return bonusScore;
    }

    /**
     * Gera a resposta deste intent
     * @param {Object} profile - Perfil atual do paciente
     * @returns {string|null} Resposta formatada
     */
    answer(profile) {
      if (!this.answerFn) return null;
      return this.answerFn(profile);
    }
  }

  // Expor classe para uso global
  window.App.Intent = Intent;
  
  return Intent;
});

