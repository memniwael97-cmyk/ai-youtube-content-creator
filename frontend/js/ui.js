/**
 * UI Utilities - Sidebar, toasts, loading states, dark mode
 */
const UI = {
  navItems: [
    { href: 'dashboard.html', icon: '📊', label: 'Dashboard' },
    { href: 'titles.html', icon: '🎯', label: 'Titres SEO' },
    { href: 'script.html', icon: '📝', label: 'Scripts' },
    { href: 'description.html', icon: '📋', label: 'Descriptions' },
    { href: 'thumbnails.html', icon: '🖼️', label: 'Miniatures' },
    { href: 'markdown.html', icon: '📄', label: 'Analyse Markdown' },
    { href: 'settings.html', icon: '⚙️', label: 'Paramètres' },
  ],

  /**
   * Require authentication - redirect if not logged in
   */
  requireAuth() {
    if (!API.getToken()) {
      window.location.href = '/pages/login.html';
      return false;
    }
    return true;
  },

  /**
   * Redirect if already logged in
   */
  redirectIfAuth() {
    if (API.getToken()) {
      window.location.href = '/pages/dashboard.html';
    }
  },

  /**
   * Render sidebar layout
   */
  renderLayout(activePage) {
    const user = API.getUser();
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    sidebar.innerHTML = `
      <div class="flex flex-col h-full">
        <div class="p-6 border-b border-surface-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-brand-600 rounded-lg flex items-center justify-center text-xl">▶</div>
            <div>
              <h1 class="font-bold text-sm leading-tight">AI YouTube</h1>
              <p class="text-xs text-gray-500">Content Creator</p>
            </div>
          </div>
        </div>

        <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
          ${this.navItems
            .map(
              (item) => `
            <a href="${item.href}" class="sidebar-link ${activePage === item.href ? 'active' : ''}">
              <span class="text-lg">${item.icon}</span>
              <span class="text-sm font-medium">${item.label}</span>
            </a>
          `
            )
            .join('')}
        </nav>

        <div class="p-4 border-t border-surface-800">
          <div class="flex items-center gap-3 px-4 py-3">
            <div class="w-8 h-8 bg-brand-600/30 rounded-full flex items-center justify-center text-sm font-bold">
              ${user?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium truncate">${user?.name || 'User'}</p>
              <p class="text-xs text-gray-500 truncate">${user?.email || ''}</p>
            </div>
          </div>
          <button onclick="UI.logout()" class="w-full mt-2 btn-secondary text-sm py-2">
            Déconnexion
          </button>
        </div>
      </div>
    `;
  },

  /**
   * Setup mobile menu toggle
   */
  setupMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (!toggle || !sidebar) return;

    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('-translate-x-full');
      overlay?.classList.toggle('hidden');
    });

    overlay?.addEventListener('click', () => {
      sidebar.classList.add('-translate-x-full');
      overlay.classList.add('hidden');
    });
  },

  logout() {
    API.removeToken();
    window.location.href = '/pages/login.html';
  },

  /**
   * Show toast notification
   */
  toast(message, type = 'info') {
    const colors = {
      success: 'bg-green-600',
      error: 'bg-red-600',
      info: 'bg-blue-600',
    };

    const toast = document.createElement('div');
    toast.className = `fixed bottom-6 right-6 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-2xl z-50 animate-fade-in text-sm font-medium`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  /**
   * Set button loading state
   */
  setLoading(button, loading) {
    if (!button) return;
    if (loading) {
      button.dataset.originalText = button.innerHTML;
      button.innerHTML = '<span class="loader"></span> Génération...';
      button.disabled = true;
    } else {
      button.innerHTML = button.dataset.originalText || button.innerHTML;
      button.disabled = false;
    }
  },

  /**
   * Render model selector dropdown
   */
  async renderModelSelector(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    try {
      const { models } = await API.getModels();
      const user = API.getUser();
      const selected = user?.preferredModel || 'openai/gpt-4o-mini';

      container.innerHTML = `
        <label class="block text-sm font-medium text-gray-400 mb-2">Modèle IA</label>
        <select id="ai-model" class="input-field">
          ${Object.entries(models)
            .map(
              ([id, info]) =>
                `<option value="${id}" ${id === selected ? 'selected' : ''}>${info.provider} - ${info.name}</option>`
            )
            .join('')}
        </select>
      `;
    } catch {
      container.innerHTML = `
        <select id="ai-model" class="input-field">
          <option value="openai/gpt-4o-mini">OpenAI - GPT-4o Mini</option>
        </select>
      `;
    }
  },

  getSelectedModel() {
    return document.getElementById('ai-model')?.value || 'openai/gpt-4o-mini';
  },

  /**
   * Copy text to clipboard
   */
  async copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      this.toast('Copié dans le presse-papier !', 'success');
    } catch {
      this.toast('Erreur de copie', 'error');
    }
  },

  /**
   * Format date
   */
  formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  /**
   * Score color helper
   */
  scoreColor(score) {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  },
};

window.UI = UI;
