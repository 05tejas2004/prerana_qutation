// Authentication service (Base44-free)
// Placeholder implementations are provided so the app is standalone.
// Replace internals with Firebase/Supabase/Node backend calls when ready.

const TOKEN_KEY = 'prerana_auth_token';
const USER_KEY = 'prerana_auth_user';

function safeJsonParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function setSession(token, user) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export const authService = {
  async getCurrentUser() {
    const userRaw = localStorage.getItem(USER_KEY);
    const user = safeJsonParse(userRaw);
    return user || null;
  },

  async login({ email, password }) {
    // TODO: Integrate with real backend/provider.
    // Placeholder: accept any non-empty credentials.
    if (!email || !password) {
      const err = new Error('Invalid email or password');
      throw err;
    }

    const token = `demo_${btoa(unescape(encodeURIComponent(email)))}_${Date.now()}`;
    const user = {
      id: email,
      email,
      roles: ['user']
    };

    setSession(token, user);
    return { access_token: token, user };
  },

  async signup({ email, password }) {
    // TODO: Integrate with real backend/provider.
    if (!email || !password) {
      const err = new Error('Invalid email or password');
      throw err;
    }

    // Placeholder: treat signup as immediate account creation.
    const token = `demo_signup_${btoa(unescape(encodeURIComponent(email)))}_${Date.now()}`;
    const user = {
      id: email,
      email,
      roles: ['user']
    };

    setSession(token, user);
    return { access_token: token, user };
  },

  async logout() {
    clearSession();
  },

  async requestPasswordReset({ email }) {
    // TODO: integrate
    if (!email) throw new Error('Email is required');
    return { ok: true };
  },

  async resetPassword({ resetToken, newPassword }) {
    // TODO: integrate
    if (!resetToken) throw new Error('Invalid reset token');
    if (!newPassword) throw new Error('New password is required');
    return { ok: true };
  },

  async loginWithProvider({ provider }) {
    // TODO: integrate OAuth.
    const token = `demo_oauth_${provider}_${Date.now()}`;
    const user = {
      id: `oauth_${provider}`,
      email: `${provider}@example.com`,
      roles: ['user']
    };
    setSession(token, user);
    return { access_token: token, user };
  }
};

