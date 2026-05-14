// PotHub Auth System — Backend Integration
(function() {
  'use strict';

  window.PotHub = window.PotHub || {};
  const Auth = window.PotHub.Auth = {};
  const STORAGE_KEY = 'pothub_user';

  Auth.init = function() {
    Auth.bindForms();
    Auth.checkSession();
  };

  Auth.getUser = function() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) { return null; }
  };

  Auth.setUser = function(user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  };

  Auth.logout = async function() {
    try {
      await api.logout();
    } catch {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem(STORAGE_KEY);
      window.location.href = 'login.html';
    }
  };

  Auth.isLoggedIn = function() {
    return !!localStorage.getItem('accessToken');
  };

  Auth.checkSession = async function() {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const res = await api.getMe();
      if (res.success) {
        Auth.setUser(res.data);
      }
    } catch {
      // Token invalid, clear it
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  Auth.bindForms = function() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = loginForm.querySelector('[name="email"]').value;
        const password = loginForm.querySelector('[name="password"]').value;

        try {
          const res = await api.login({ email, password });
          if (res.success) {
            localStorage.setItem('accessToken', res.data.accessToken);
            localStorage.setItem('refreshToken', res.data.refreshToken);
            Auth.setUser(res.data.user);
            if (PotHub.App) PotHub.App.toast('Welcome back!', 'success');
            setTimeout(() => window.location.href = 'index.html', 800);
          }
        } catch (err) {
          if (PotHub.App) PotHub.App.toast(err.message || 'Login failed', 'error');
        }
      });
    }

    // Register form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = registerForm.querySelector('[name="email"]').value;
        const name = registerForm.querySelector('[name="name"]').value;
        const password = registerForm.querySelector('[name="password"]').value;

        // Split name into first/last
        const nameParts = name.split(' ');
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(' ') || '';

        try {
          const res = await api.register({ email, password, firstName, lastName });
          if (res.success) {
            localStorage.setItem('accessToken', res.data.accessToken);
            localStorage.setItem('refreshToken', res.data.refreshToken);
            Auth.setUser(res.data.user);
            if (PotHub.App) PotHub.App.toast('Account created!', 'success');
            setTimeout(() => window.location.href = 'index.html', 800);
          }
        } catch (err) {
          if (PotHub.App) PotHub.App.toast(err.message || 'Registration failed', 'error');
        }
      });
    }

    // Logout buttons
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-logout]');
      if (btn) Auth.logout();
    });

    // Update account page
    const accountName = document.getElementById('account-name');
    const accountEmail = document.getElementById('account-email');
    if (accountName || accountEmail) {
      const user = Auth.getUser();
      if (!user && !Auth.isLoggedIn()) { window.location.href = 'login.html'; return; }
      if (user) {
        if (accountName) accountName.textContent = user.firstName || user.name || user.email.split('@')[0];
        if (accountEmail) accountEmail.textContent = user.email;
      }
    }
  };

  Auth.init();
})();
