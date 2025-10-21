/**
 * App Bootstrap - Inicialização do aplicativo
 * 
 * Coordena o carregamento de perfis e inicialização de todos os componentes.
 * Este é o ponto de entrada principal do aplicativo.
 */
ModuleLoader.define('Bootstrap', [
  'ProfileManager', 
  'IntentRegistry', 
  'Router',
  'intent:general_profile',
  'intent:age',
  'intent:birthplace',
  'intent:marital_status',
  'intent:children_count',
  'intent:residence',
  'intent:lives_with',
  'intent:children_ages'
], function(ProfileManager, IntentRegistry, Router) {
  window.App = window.App || {};

  /**
   * Configuração do aplicativo
   */
  const AppConfig = {
    // IDs dos perfis a serem carregados
    profilesToLoad: ['profile_1', 'profile_2'],
    
    // Perfil ativo inicial
    defaultProfile: 'profile_1',
    
    // Modo de carregamento: 'async' carrega via fetch, 'sync' usa registerProfile
    loadMode: 'sync', // Usando sync por padrão para compatibilidade com file://
    
    // Debug mode
    debug: true
  };

  /**
   * Inicializa o aplicativo
   */
  async function init() {
    try {
      log('🚀 Iniciando aplicativo...');

      // 1. Verificar dependências
      checkDependencies();

      // 2. Carregar perfis
      await loadProfiles();

      // 3. Definir perfil ativo
      setActiveProfile();

      // 4. Verificar intents registrados
      checkIntents();

      // 5. Log de conclusão
      logStats();

      log('✅ Aplicativo inicializado com sucesso!');

    } catch (error) {
      console.error('❌ Erro ao inicializar aplicativo:', error);
      throw error;
    }
  }

  /**
   * Verifica se todas as dependências estão carregadas
   */
  function checkDependencies() {
    const required = [
      'NLP',
      'Subject',
      'TopicClassifier',
      'Intent',
      'IntentRegistry',
      'ProfileManager',
      'Router'
    ];

    const missing = required.filter(dep => !window.App[dep]);
    
    if (missing.length > 0) {
      throw new Error(`Dependências não carregadas: ${missing.join(', ')}`);
    }

    log('✓ Todas as dependências carregadas (via ModuleLoader)');
  }

  /**
   * Carrega perfis baseado no modo configurado
   */
  async function loadProfiles() {
    if (AppConfig.loadMode === 'async') {
      // Modo assíncrono - carrega via fetch (requer servidor HTTP)
      log('Carregando perfis via fetch...');
      await ProfileManager.loadProfiles(AppConfig.profilesToLoad);
    } else {
      // Modo síncrono - carrega perfis hardcoded (funciona em file://)
      log('Carregando perfis em modo síncrono...');
      loadProfilesSync();
    }
  }

  /**
   * Carrega perfis de forma síncrona (para ambientes sem servidor)
   */
  function loadProfilesSync() {
    // Profile 1 - V.M.S. (Schema v2.0)
    ProfileManager.registerProfile('profile_1', {
      "id": "profile_1",
      "metadata": {
        "versao_schema": "2.0",
        "data_cadastro": "2025-10-15",
        "ultima_atualizacao": "2025-10-21"
      },
      "identificacao": {
        "iniciais": "V.M.S.",
        "genero": "feminino",
        "idade": 59,
        "data_nascimento": "1966-03-15"
      },
      "origem": {
        "naturalidade": {
          "estado": "Bahia",
          "pais": "Brasil"
        },
        "historico_migratorio": [
          {
            "ano": 1985,
            "idade_na_epoca": 19,
            "origem": "Bahia",
            "destino": "São Paulo",
            "tempo_residencia_anos": 40
          }
        ]
      },
      "estado_civil": {
        "status": "casada",
        "desde": 1985
      },
      "familia": {
        "filhos": [
          {
            "posicao": 1,
            "idade": 18,
            "genero": "masculino",
            "mora_com_paciente": false
          },
          {
            "posicao": 2,
            "idade": 15,
            "genero": "feminino",
            "mora_com_paciente": true
          },
          {
            "posicao": 3,
            "idade": 10,
            "genero": "masculino",
            "mora_com_paciente": false,
            "observacao": "É neto, filho da filha do meio"
          }
        ],
        "total_filhos": 3
      },
      "residencia_atual": {
        "tipo_imovel": "casa",
        "situacao_propriedade": "alugada",
        "localizacao": {
          "bairro": "São Remo",
          "tipo_area": "comunidade",
          "cidade": "São Paulo",
          "estado": "SP"
        }
      },
      "composicao_domiciliar": [
        {
          "relacao": "paciente",
          "identificacao": "V.M.S.",
          "idade": 59
        },
        {
          "relacao": "cônjuge",
          "identificacao": "marido",
          "genero": "masculino"
        },
        {
          "relacao": "filha",
          "identificacao": "filha do meio",
          "idade": 15,
          "posicao_entre_filhos": 2
        },
        {
          "relacao": "neto",
          "identificacao": "neto",
          "idade": 10,
          "filho_de_posicao": 2
        }
      ],
      "texto_narrativo": "Paciente V.M.S., com 59 anos, mulher, nasceu na Bahia, mas chegou a São Paulo há 40 anos, onde se casou e criou seus 3 filhos. Reside em casa alugada na comunidade São Remo, junto com seu marido, a filha do meio e o neto de 10 anos."
    });

    // Profile 2 - J.S.O. (Schema v2.0)
    ProfileManager.registerProfile('profile_2', {
      "id": "profile_2",
      "metadata": {
        "versao_schema": "2.0",
        "data_cadastro": "2025-10-15",
        "ultima_atualizacao": "2025-10-21"
      },
      "identificacao": {
        "iniciais": "J.S.O.",
        "genero": "masculino",
        "idade": 45,
        "data_nascimento": "1980-07-22"
      },
      "origem": {
        "naturalidade": {
          "estado": "Pernambuco",
          "pais": "Brasil"
        },
        "historico_migratorio": [
          {
            "ano": 2010,
            "idade_na_epoca": 30,
            "origem": "Pernambuco",
            "destino": "São Paulo",
            "tempo_residencia_anos": 15
          }
        ]
      },
      "estado_civil": {
        "status": "divorciado",
        "desde": 2018
      },
      "familia": {
        "filhos": [
          {
            "posicao": 1,
            "idade": 12,
            "genero": "masculino",
            "mora_com_paciente": false,
            "observacao": "Mora com a mãe"
          },
          {
            "posicao": 2,
            "idade": 8,
            "genero": "feminino",
            "mora_com_paciente": false,
            "observacao": "Mora com a mãe"
          }
        ],
        "total_filhos": 2
      },
      "residencia_atual": {
        "tipo_imovel": "apartamento",
        "situacao_propriedade": "próprio",
        "localizacao": {
          "bairro": "Vila Mariana",
          "tipo_area": "urbano",
          "cidade": "São Paulo",
          "estado": "SP"
        }
      },
      "composicao_domiciliar": [
        {
          "relacao": "paciente",
          "identificacao": "J.S.O.",
          "idade": 45
        }
      ],
      "texto_narrativo": "Paciente J.S.O., com 45 anos, homem, nasceu em Pernambuco e veio para São Paulo há 15 anos. É divorciado, tem 2 filhos que moram com a mãe. Atualmente reside sozinho em apartamento próprio na Vila Mariana."
    });

    log(`✓ ${AppConfig.profilesToLoad.length} perfis carregados (Schema v2.0)`);
  }

  /**
   * Define o perfil ativo padrão
   */
  function setActiveProfile() {
    const success = ProfileManager.setActive(AppConfig.defaultProfile);
    if (!success) {
      throw new Error(`Falha ao definir perfil ativo: ${AppConfig.defaultProfile}`);
    }
    log(`✓ Perfil ativo: ${AppConfig.defaultProfile}`);
  }

  /**
   * Verifica se há intents registrados
   */
  function checkIntents() {
    const intents = IntentRegistry.getAll();
    if (intents.length === 0) {
      console.warn('⚠️ Nenhum intent registrado!');
    } else {
      log(`✓ ${intents.length} intents registrados`);
    }
  }

  /**
   * Exibe estatísticas do aplicativo
   */
  function logStats() {
    if (!AppConfig.debug) return;

    const currentProfile = ProfileManager.getCurrent();
    const stats = {
      perfis: ProfileManager.getAllProfiles().map(p => p.id),
      perfilAtivo: currentProfile?.identificacao?.iniciais || currentProfile?.nome_iniciais || 'N/A',
      schemaVersion: currentProfile?.metadata?.versao_schema || 'legado',
      intents: IntentRegistry.getAll().map(i => i.id),
      threshold: Router.threshold
    };

    console.log('📊 Estatísticas do App:', stats);
  }

  /**
   * Função auxiliar de log
   */
  function log(message) {
    if (AppConfig.debug) {
      console.log(`[Bootstrap] ${message}`);
    }
  }

  /**
   * API pública para trocar perfil em runtime
   */
  window.App.switchProfile = function(profileId) {
    const success = ProfileManager.setActive(profileId);
    if (success) {
      const profile = ProfileManager.getCurrent();
      const iniciais = profile.identificacao?.iniciais || profile.nome_iniciais;
      console.log(`✓ Perfil alterado para: ${iniciais} (${profileId})`);
      return true;
    } else {
      console.error(`✗ Perfil não encontrado: ${profileId}`);
      return false;
    }
  };

  /**
   * API pública para listar perfis disponíveis
   */
  window.App.listProfiles = function() {
    const profiles = ProfileManager.getAllProfiles();
    console.log('📋 Perfis disponíveis:');
    profiles.forEach(p => {
      const active = p.id === ProfileManager.activeProfileId ? '✓' : ' ';
      const iniciais = p.profile.identificacao?.iniciais || p.profile.nome_iniciais;
      const idade = p.profile.identificacao?.idade || p.profile.idade;
      console.log(`  [${active}] ${p.id}: ${iniciais} (${idade} anos)`);
    });
    return profiles;
  };

  // Expor configuração e função de init
  window.App.AppConfig = AppConfig;
  window.App.Bootstrap = { init };

  // Auto-inicializar quando módulos estiverem prontos
  window.addEventListener('modulesLoaded', init);

  return { init, AppConfig };
});

