// API service layer (Base44-free)
// Placeholder implementations are provided so the app is standalone.

export const apiService = {
  // Users
  async getUsers() {
    return [];
  },

  // Generic integration placeholder
  async uploadFile({ file }) {
    // TODO: Replace with Firebase/Supabase/Node upload.
    // Must return { file_url }
    return { file_url: '' };
  },

  // Example entities placeholders (add as needed when migrating db.entities usage)
  async getEntityList(entityName) {
    return [];
  },

  async getEntityById(entityName, id) {
    return null;
  },

  async createEntity(entityName, payload) {
    return payload || {};
  },

  async updateEntity(entityName, id, payload) {
    return { id, ...(payload || {}) };
  },

  async deleteEntity(entityName, id) {
    return { ok: true, id };
  }
};

