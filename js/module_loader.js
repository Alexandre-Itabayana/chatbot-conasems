/**
 * Module Loader - Sistema profissional de carregamento de módulos
 * 
 * Elimina dependência da ordem de carregamento no HTML.
 * Cada módulo declara suas dependências e o loader garante a ordem correta.
 */
(function (window) {
  'use strict';

  const ModuleLoader = {
    // Registro de módulos
    modules: new Map(),
    
    // Módulos inicializados
    initialized: new Set(),
    
    // Callbacks aguardando módulos
    pending: [],
    
    // Status de inicialização
    isBootstrapping: false,
    bootstrapComplete: false,

    /**
     * Registra um novo módulo
     * @param {string} name - Nome do módulo
     * @param {Array<string>} dependencies - Lista de dependências
     * @param {Function} factory - Função de inicialização do módulo
     */
    define(name, dependencies, factory) {
      if (this.modules.has(name)) {
        console.warn(`[ModuleLoader] Módulo "${name}" já foi registrado. Substituindo...`);
      }

      this.modules.set(name, {
        name,
        dependencies: dependencies || [],
        factory,
        initialized: false,
        exports: null
      });

      console.log(`[ModuleLoader] Módulo registrado: ${name}`);

      // Se já estamos inicializando, tenta inicializar este módulo
      if (this.isBootstrapping) {
        this._tryInitialize(name);
      }
    },

    /**
     * Tenta inicializar um módulo (se dependências estiverem prontas)
     * @private
     */
    _tryInitialize(name) {
      const module = this.modules.get(name);
      
      if (!module) {
        throw new Error(`[ModuleLoader] Módulo "${name}" não encontrado`);
      }

      // Já inicializado
      if (module.initialized) {
        return module.exports;
      }

      // Verifica se todas as dependências estão prontas
      for (const dep of module.dependencies) {
        const depModule = this.modules.get(dep);
        if (!depModule || !depModule.initialized) {
          return null; // Dependências ainda não prontas
        }
      }

      // Todas as dependências prontas, inicializa
      console.log(`[ModuleLoader] Inicializando: ${name}`);

      try {
        // Passa as dependências como argumentos
        const depExports = module.dependencies.map(dep => 
          this.modules.get(dep).exports
        );

        module.exports = module.factory(...depExports) || {};
        module.initialized = true;
        this.initialized.add(name);

        console.log(`[ModuleLoader] ✓ ${name} inicializado`);

        // Tenta inicializar outros módulos que dependem deste
        this._tryInitializePending();

        return module.exports;
      } catch (error) {
        console.error(`[ModuleLoader] Erro ao inicializar "${name}":`, error);
        throw error;
      }
    },

    /**
     * Tenta inicializar módulos pendentes
     * @private
     */
    _tryInitializePending() {
      const modulesToTry = Array.from(this.modules.keys())
        .filter(name => !this.initialized.has(name));

      let anyInitialized = false;
      
      for (const name of modulesToTry) {
        const result = this._tryInitialize(name);
        if (result !== null) {
          anyInitialized = true;
        }
      }

      // Se inicializou algum, tenta novamente (cascata)
      if (anyInitialized) {
        this._tryInitializePending();
      }
    },

    /**
     * Inicializa todos os módulos na ordem correta
     */
    bootstrap() {
      if (this.isBootstrapping) {
        console.warn('[ModuleLoader] Bootstrap já em andamento');
        return;
      }

      this.isBootstrapping = true;
      console.log('[ModuleLoader] 🚀 Iniciando bootstrap...');

      // Tenta inicializar todos os módulos
      this._tryInitializePending();

      // Verifica se há módulos não inicializados
      const notInitialized = Array.from(this.modules.keys())
        .filter(name => !this.initialized.has(name));

      if (notInitialized.length > 0) {
        console.error('[ModuleLoader] ❌ Módulos não inicializados:', notInitialized);
        
        // Mostra dependências faltantes
        notInitialized.forEach(name => {
          const module = this.modules.get(name);
          const missingDeps = module.dependencies.filter(dep => !this.initialized.has(dep));
          if (missingDeps.length > 0) {
            console.error(`  - ${name} aguardando: ${missingDeps.join(', ')}`);
          }
        });

        throw new Error('Alguns módulos não puderam ser inicializados. Verifique dependências.');
      }

      this.bootstrapComplete = true;
      console.log('[ModuleLoader] ✅ Bootstrap concluído!');
      console.log(`[ModuleLoader] Total de módulos: ${this.initialized.size}`);

      // Dispara evento de conclusão
      window.dispatchEvent(new CustomEvent('modulesLoaded'));
    },

    /**
     * Aguarda um módulo estar pronto
     * @param {string} name - Nome do módulo
     * @returns {Promise} Resolve quando o módulo estiver pronto
     */
    async waitFor(name) {
      if (this.initialized.has(name)) {
        return this.modules.get(name).exports;
      }

      return new Promise((resolve, reject) => {
        const checkInterval = setInterval(() => {
          if (this.initialized.has(name)) {
            clearInterval(checkInterval);
            resolve(this.modules.get(name).exports);
          } else if (this.bootstrapComplete) {
            clearInterval(checkInterval);
            reject(new Error(`Módulo "${name}" não foi inicializado`));
          }
        }, 50);
      });
    },

    /**
     * Retorna um módulo inicializado
     * @param {string} name - Nome do módulo
     * @returns {*} Exports do módulo
     */
    get(name) {
      const module = this.modules.get(name);
      if (!module) {
        throw new Error(`[ModuleLoader] Módulo "${name}" não existe`);
      }
      if (!module.initialized) {
        throw new Error(`[ModuleLoader] Módulo "${name}" ainda não foi inicializado`);
      }
      return module.exports;
    },

    /**
     * Verifica se um módulo está pronto
     * @param {string} name - Nome do módulo
     * @returns {boolean}
     */
    isReady(name) {
      return this.initialized.has(name);
    },

    /**
     * Lista todos os módulos e seus status
     */
    listModules() {
      console.log('📦 Módulos Registrados:');
      this.modules.forEach((module, name) => {
        const status = module.initialized ? '✓' : '⏳';
        const deps = module.dependencies.length > 0 
          ? ` (deps: ${module.dependencies.join(', ')})` 
          : '';
        console.log(`  ${status} ${name}${deps}`);
      });
    }
  };

  // Expor globalmente
  window.ModuleLoader = ModuleLoader;

  // Auto-bootstrap quando DOM estiver pronto
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      // Pequeno delay para garantir que todos os scripts foram carregados
      setTimeout(() => ModuleLoader.bootstrap(), 100);
    });
  } else {
    // DOM já está pronto
    setTimeout(() => ModuleLoader.bootstrap(), 100);
  }

})(window);

