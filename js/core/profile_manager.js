/**
 * Profile Manager - Gerenciador de perfis de pacientes
 * 
 * Responsável por carregar, armazenar e fornecer acesso aos perfis de pacientes.
 * Suporta múltiplos perfis e troca em runtime.
 */
ModuleLoader.define('ProfileManager', [], function() {
  window.App = window.App || {};

  class ProfileManager {
    constructor() {
      this.profiles = new Map(); // id -> profile data
      this.activeProfileId = null;
    }

    /**
     * Carrega múltiplos perfis
     * @param {Array<string>} profileIds - IDs dos perfis a carregar
     * @returns {Promise<void>}
     */
    async loadProfiles(profileIds) {
      const promises = profileIds.map(id => this.loadProfile(id));
      await Promise.all(promises);
      console.log(`[ProfileManager] ${profileIds.length} perfis carregados`);
    }

    /**
     * Carrega um perfil individual
     * @param {string} profileId - ID do perfil (nome do arquivo sem extensão)
     * @returns {Promise<Object>} Profile data
     */
    async loadProfile(profileId) {
      try {
        const response = await fetch(`profiles/${profileId}.json`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const profileData = await response.json();
        
        // Validar perfil básico
        this._validateProfile(profileData, profileId);
        
        this.profiles.set(profileId, profileData);
        console.log(`[ProfileManager] Perfil carregado: ${profileId}`);
        return profileData;
      } catch (error) {
        console.error(`[ProfileManager] Erro ao carregar perfil ${profileId}:`, error);
        throw error;
      }
    }

    /**
     * Carrega um perfil de forma síncrona (para compatibilidade)
     * @param {string} profileId - ID do perfil
     * @param {Object} profileData - Dados do perfil
     */
    registerProfile(profileId, profileData) {
      this._validateProfile(profileData, profileId);
      this.profiles.set(profileId, profileData);
      console.log(`[ProfileManager] Perfil registrado: ${profileId}`);
    }

    /**
     * Valida estrutura básica do perfil
     * @private
     */
    _validateProfile(profileData, profileId) {
      if (!profileData || typeof profileData !== 'object') {
        throw new Error(`Perfil ${profileId} inválido: deve ser um objeto`);
      }
      // Validações básicas podem ser expandidas
      return true;
    }

    /**
     * Define qual perfil está ativo
     * @param {string} profileId - ID do perfil a ativar
     * @returns {boolean} Sucesso
     */
    setActive(profileId) {
      if (!this.profiles.has(profileId)) {
        console.error(`[ProfileManager] Perfil não encontrado: ${profileId}`);
        return false;
      }
      this.activeProfileId = profileId;
      console.log(`[ProfileManager] Perfil ativo: ${profileId}`);
      return true;
    }

    /**
     * Retorna o perfil ativo atual
     * @returns {Object|null} Profile data ou null
     */
    getCurrent() {
      if (!this.activeProfileId) {
        console.warn('[ProfileManager] Nenhum perfil ativo');
        return null;
      }
      return this.profiles.get(this.activeProfileId) || null;
    }

    /**
     * Retorna um perfil específico por ID
     * @param {string} profileId - ID do perfil
     * @returns {Object|null} Profile data ou null
     */
    getProfile(profileId) {
      return this.profiles.get(profileId) || null;
    }

    /**
     * Retorna todos os perfis carregados
     * @returns {Array<Object>} Array com {id, profile}
     */
    getAllProfiles() {
      return Array.from(this.profiles.entries()).map(([id, profile]) => ({
        id,
        profile
      }));
    }

    /**
     * Verifica se há perfil ativo
     * @returns {boolean}
     */
    hasActiveProfile() {
      return this.activeProfileId !== null && this.profiles.has(this.activeProfileId);
    }

    /**
     * Remove um perfil
     * @param {string} profileId - ID do perfil a remover
     */
    removeProfile(profileId) {
      if (this.activeProfileId === profileId) {
        this.activeProfileId = null;
      }
      this.profiles.delete(profileId);
      console.log(`[ProfileManager] Perfil removido: ${profileId}`);
    }

    /**
     * Limpa todos os perfis
     */
    clear() {
      this.profiles.clear();
      this.activeProfileId = null;
      console.log('[ProfileManager] Todos os perfis removidos');
    }
  }

  // Criar instância global singleton
  const instance = new ProfileManager();
  window.App.ProfileManager = instance;
  
  return instance;
});

