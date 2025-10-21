/**
 * Topic Classifier - Classificador de Tópicos da Pergunta
 * 
 * Sistema que identifica o TEMA da pergunta antes de tentar match com intents.
 * Usa keywords semânticas, sinônimos e fuzzy matching básico.
 */
ModuleLoader.define('TopicClassifier', ['NLP'], function(NLP) {
  window.App = window.App || {};

  /**
   * Dicionário de tópicos com keywords semânticas expandidas
   */
  const TOPIC_KEYWORDS = {
    IDADE: {
      primarias: ['idade', 'anos', 'velho', 'novo', 'jovem'],
      secundarias: ['nascimento', 'data', 'aniversário', 'nasceu', 'quantos'],
      contextuais: ['tem', 'está', 'completou', 'faz', 'completa'],
      peso: 1.0
    },
    
    NATURALIDADE: {
      primarias: ['nasceu', 'natural', 'naturalidade', 'origem'],
      secundarias: ['de onde', 'veio', 'vem', 'originário', 'provém'],
      contextuais: ['bahia', 'pernambuco', 'estado', 'cidade', 'local'],
      peso: 1.0
    },
    
    ESTADO_CIVIL: {
      primarias: ['casado', 'casada', 'solteiro', 'solteira', 'divorciado', 'divorciada', 'viúvo', 'viúva'],
      secundarias: ['estado civil', 'matrimônio', 'união', 'relacionamento'],
      contextuais: ['marido', 'esposa', 'cônjuge', 'companheiro', 'companheira'],
      peso: 0.9
    },
    
    FILHOS: {
      primarias: ['filho', 'filhos', 'filha', 'filhas', 'criança', 'crianças'],
      secundarias: ['descendente', 'prole', 'quantos', 'tem'],
      contextuais: ['neto', 'neta', 'família'],
      peso: 1.0
    },
    
    RESIDENCIA: {
      primarias: ['mora', 'reside', 'moradia', 'residência', 'endereço'],
      secundarias: ['casa', 'apartamento', 'local', 'lugar', 'fica', 'vive'],
      contextuais: ['onde', 'bairro', 'rua', 'avenida', 'comunidade'],
      peso: 1.0
    },
    
    COMPOSICAO_FAMILIAR: {
      primarias: ['mora com', 'vive com', 'companhia', 'acompanhado'],
      secundarias: ['quem mora', 'com quem', 'sozinho', 'sozinha'],
      contextuais: ['família', 'parente', 'familiar'],
      peso: 0.9
    },
    
    PERFIL_GERAL: {
      primarias: ['quem é', 'quem e', 'conte sobre', 'fale sobre', 'me fala sobre'],
      secundarias: ['perfil', 'resumo', 'informações', 'informacoes', 'dados', 'historia', 'histórico'],
      contextuais: ['paciente', 'pessoa', 'ela', 'ele', 'geral', 'completo'],
      peso: 1.0
    }
  };

  /**
   * Sinônimos e variações ortográficas
   */
  const SYNONYMS = {
    'idad': ['idade'],
    'ano': ['anos'],
    'nasce': ['nasceu', 'nascimento'],
    'nasciment': ['nascimento'],
    'natura': ['natural', 'naturalidade'],
    'orige': ['origem'],
    'casa': ['casado', 'casada'],
    'soltei': ['solteiro', 'solteira'],
    'divorcia': ['divorciado', 'divorciada'],
    'viuv': ['viúvo', 'viúva'],
    'filh': ['filho', 'filhos', 'filha', 'filhas'],
    'crian': ['criança', 'crianças'],
    'mor': ['mora', 'morar', 'moradia'],
    'resid': ['reside', 'residir', 'residência'],
    'enderec': ['endereço'],
    'loca': ['local', 'localização']
  };

  /**
   * Calcula distância de Levenshtein (fuzzy matching)
   */
  function levenshteinDistance(str1, str2) {
    const m = str1.length;
    const n = str2.length;
    const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (str1[i - 1] === str2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = Math.min(
            dp[i - 1][j] + 1,    // deletion
            dp[i][j - 1] + 1,    // insertion
            dp[i - 1][j - 1] + 1 // substitution
          );
        }
      }
    }

    return dp[m][n];
  }

  /**
   * Verifica se duas palavras são similares (fuzzy match)
   */
  function isSimilar(word1, word2, threshold = 2) {
    if (word1 === word2) return true;
    if (word1.includes(word2) || word2.includes(word1)) return true;
    
    const distance = levenshteinDistance(word1, word2);
    const maxLen = Math.max(word1.length, word2.length);
    
    // Permite até 2 caracteres de diferença para palavras longas
    if (maxLen >= 6) return distance <= threshold;
    // Para palavras curtas, mais restritivo
    return distance <= 1;
  }

  /**
   * Expande palavra usando sinônimos
   */
  function expandWord(word) {
    const normalized = NLP.norm(word);
    const expansions = [normalized];
    
    // Procurar por stems/prefixos nos sinônimos
    for (const [stem, synonyms] of Object.entries(SYNONYMS)) {
      if (normalized.startsWith(stem) || normalized.includes(stem)) {
        expansions.push(...synonyms);
      }
    }
    
    return [...new Set(expansions)];
  }

  /**
   * Classifica o tópico da pergunta
   * @param {string} textRaw - Texto bruto da pergunta
   * @returns {Array<Object>} Array de tópicos com scores [{topic, score, confidence}]
   */
  function classifyTopics(textRaw) {
    const text = NLP.norm(textRaw);
    const words = text.split(/\s+/);
    const topicScores = {};

    // Inicializar scores
    for (const topic in TOPIC_KEYWORDS) {
      topicScores[topic] = 0;
    }

    // Processar cada palavra da pergunta
    for (const word of words) {
      if (word.length < 3) continue; // Ignorar palavras muito curtas
      
      const expandedWords = expandWord(word);

      // Verificar match em cada tópico
      for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
        let wordScore = 0;

        // Match exato em keywords primárias
        for (const primary of keywords.primarias) {
          if (expandedWords.some(w => w === primary || isSimilar(w, primary))) {
            wordScore = Math.max(wordScore, 3 * keywords.peso);
          }
        }

        // Match em keywords secundárias
        for (const secondary of keywords.secundarias) {
          if (expandedWords.some(w => w === secondary || isSimilar(w, secondary))) {
            wordScore = Math.max(wordScore, 2 * keywords.peso);
          }
        }

        // Match em keywords contextuais
        for (const contextual of keywords.contextuais) {
          if (expandedWords.some(w => w === contextual || isSimilar(w, contextual))) {
            wordScore = Math.max(wordScore, 1 * keywords.peso);
          }
        }

        topicScores[topic] += wordScore;
      }
    }

    // Ordenar por score e retornar
    const results = Object.entries(topicScores)
      .map(([topic, score]) => ({
        topic,
        score,
        confidence: score >= 3 ? 'alta' : score >= 2 ? 'média' : score >= 1 ? 'baixa' : 'nenhuma'
      }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score);

    return results;
  }

  /**
   * Retorna o tópico principal da pergunta
   * @param {string} textRaw - Texto bruto da pergunta
   * @returns {Object|null} {topic, score, confidence} ou null
   */
  function getMainTopic(textRaw) {
    const topics = classifyTopics(textRaw);
    return topics.length > 0 ? topics[0] : null;
  }

  /**
   * Verifica se a pergunta pertence a um tópico específico
   * @param {string} textRaw - Texto bruto da pergunta
   * @param {string} targetTopic - Tópico alvo (ex: 'IDADE')
   * @param {number} minScore - Score mínimo para considerar match
   * @returns {boolean}
   */
  function isTopic(textRaw, targetTopic, minScore = 1) {
    const topics = classifyTopics(textRaw);
    const match = topics.find(t => t.topic === targetTopic);
    return match && match.score >= minScore;
  }

  /**
   * Debug: mostra análise detalhada da pergunta
   */
  function analyzeQuestion(textRaw) {
    const topics = classifyTopics(textRaw);
    console.log('📊 Análise da Pergunta:', textRaw);
    console.log('🔍 Tópicos identificados:');
    topics.forEach(t => {
      console.log(`  - ${t.topic}: ${t.score.toFixed(2)} (${t.confidence})`);
    });
    
    if (topics.length === 0) {
      console.log('  ⚠️ Nenhum tópico identificado');
    }
    
    return topics;
  }

  // Expor API pública
  const TopicClassifier = {
    classify: classifyTopics,
    getMainTopic,
    isTopic,
    analyze: analyzeQuestion,
    TOPICS: Object.keys(TOPIC_KEYWORDS)
  };

  window.App.TopicClassifier = TopicClassifier;
  
  return TopicClassifier;
});

