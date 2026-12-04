(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});
  const LARGE_TEXT_KEY = 'silansia_large_text';

  let currentRoute = 'dashboard';
  let largeTextEnabled = localStorage.getItem(LARGE_TEXT_KEY) === '1';

  const PETUGAS_NAV = [
    { key: 'dashboard', label: 'Dashboard Data Lansia', icon: '📊', view: 'petugasDashboard' },
    { key: 'lansia', label: 'Data Lansia', icon: '👵', view: 'petugasLansia' },
    { key: 'pemeriksaan', label: 'Input Pemeriksaan', icon: '🩺', view: 'petugasPemeriksaan' },
    { key: 'jadwal', label: 'Jadwal Posbindu', icon: '📅', view: 'petugasJadwal' },
    { key: 'tindaklanjut', label: 'Tindak Lanjut', icon: '📌', view: 'petugasTindakLanjut' },
    { key: 'laporan', label: 'Ekspor PDF & Excel', icon: '📥', view: 'petugasLaporan' }
  ];

  const LANSIA_NAV = [
    { key: 'dashboard', label: 'Beranda', icon: '🏠', view: 'lansiaDashboard' },
    { key: 'selfcare', label: 'Self-Care & Makan', icon: '💚', view: 'lansiaSelfCare' },
    { key: 'edukasi', label: 'Video ROM & Senam', icon: '🎬', view: 'lansiaEdukasi' },
    { key: 'games', label: 'Asah Otak', icon: '🧠', view: 'lansiaGames' },
    { key: 'keamanan', label: 'Keamanan Rumah', icon: '🏡', view: 'lansiaKeamanan' },
    { key: 'pemeriksaan', label: 'Hasil Periksa', icon: '🩺', view: 'lansiaPemeriksaan' }
  ];

  async function renderPetugasShell(root, session, params = {}) {
    document.body.classList.remove('portal-lansia', 'elderly-large-text');

    const navItem = PETUGAS_NAV.find((n) => n.key === currentRoute) || PETUGAS_NAV[0];
    currentRoute = navItem.key;

    root.innerHTML = `
      <div class="petugas-shell">
        <aside class="sidebar" id="ptg-sidebar">
          <div class="sidebar-brand">
            <div class="brand-mark" style="width:40px;height:40px;font-size:1.1rem;">SL</div>
            <div>
              <h2>SILANSIA</h2>
              <small>Portal Petugas Posbindu</small>
            </div>
          </div>

          <nav class="sidebar-nav">
            ${PETUGAS_NAV.map((n) => `
              <button type="button" class="nav-btn ${n.key === currentRoute ? 'active' : ''}" data-route="${n.key}">
                <span>${n.icon}</span>
                <span>${n.label}</span>
              </button>
            `).join('')}
          </nav>

          <div class="sidebar-footer">
            <div style="font-size:0.85rem;font-weight:700;color:#fff;">${NS.utils.escapeHtml(session.nama)}</div>
            <div style="font-size:0.75rem;color:#99f6e4;margin-bottom:10px;">${NS.utils.escapeHtml(session.jabatan || 'Petugas')}</div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-logout" style="width:100%;">Keluar Akun</button>
          </div>
        </aside>

        <div class="main-area">
          <header class="topbar">
            <div class="topbar-left">
              <button type="button" class="btn-icon mobile-menu-btn" id="btn-toggle-sidebar" aria-label="Buka menu">☰</button>
              <strong style="color:var(--color-primary);">${navItem.icon} ${navItem.label}</strong>
            </div>
            <div class="row-wrap">
              <span class="badge badge-info">${NS.utils.escapeHtml(session.puskesmas || 'Posbindu Terpadu')}</span>
            </div>
          </header>
          <main class="page-content" id="ptg-page"></main>
        </div>
      </div>
    `;

    const sidebar = root.querySelector('#ptg-sidebar');
    root.querySelector('#btn-toggle-sidebar').onclick = () => sidebar.classList.toggle('open');
    root.querySelector('#btn-logout').onclick = () => {
      NS.audio.stop();
      NS.auth.logout();
      currentRoute = 'dashboard';
      bootRender();
    };

    const navigate = (routeKey, navParams = {}) => {
      currentRoute = routeKey;
      sidebar.classList.remove('open');
      renderPetugasShell(root, session, navParams);
    };

    root.querySelectorAll('[data-route]').forEach((b) => {
      b.onclick = () => navigate(b.getAttribute('data-route'));
    });

    const pageEl = root.querySelector('#ptg-page');
    const viewModule = NS.views[navItem.view];
    await viewModule.render(pageEl, { session, navigate }, params);
  }

  async function renderLansiaShell(root, session, params = {}) {
    document.body.classList.add('portal-lansia');
    document.body.classList.toggle('elderly-large-text', largeTextEnabled);

    const navItem = LANSIA_NAV.find((n) => n.key === currentRoute) || LANSIA_NAV[0];
    currentRoute = navItem.key;

    root.innerHTML = `
      <div class="lansia-shell">
        <header class="lansia-header">
          <div class="row-wrap">
            <div class="brand-mark" style="background:var(--color-primary);color:#fff;width:44px;height:44px;font-size:1.2rem;">SL</div>
            <div>
              <strong style="font-size:var(--text-lg);color:var(--color-primary);">SILANSIA — Sahabat Lansia</strong>
              <div style="font-size:var(--text-xs);color:var(--color-text-muted);">
                ${NS.utils.escapeHtml(session.nama)} (${session.usia} th) • ${NS.utils.escapeHtml(session.alamat)}
              </div>
            </div>
          </div>

          <div class="row-wrap">
            <button type="button" class="btn btn-soft" id="btn-toggle-text">
              ${largeTextEnabled ? '🔠 Teks Normal' : '🔠 Perbesar Teks'}
            </button>
            <button type="button" class="btn btn-secondary" id="btn-logout">Keluar</button>
          </div>
        </header>

        <nav class="lansia-nav-bar" aria-label="Menu Lansia">
          ${LANSIA_NAV.map((n) => `
            <button type="button" class="lansia-nav-btn ${n.key === currentRoute ? 'active' : ''}" data-route="${n.key}">
              <span>${n.icon}</span>
              <span>${n.label}</span>
            </button>
          `).join('')}
        </nav>

        <main class="lansia-content" id="lns-page"></main>
      </div>
    `;

    root.querySelector('#btn-toggle-text').onclick = () => {
      largeTextEnabled = !largeTextEnabled;
      localStorage.setItem(LARGE_TEXT_KEY, largeTextEnabled ? '1' : '0');
      renderLansiaShell(root, session, params);
    };

    root.querySelector('#btn-logout').onclick = () => {
      NS.audio.stop();
      NS.audio.stopSpeech();
      NS.auth.logout();
      currentRoute = 'dashboard';
      bootRender();
    };

    const navigate = (routeKey, navParams = {}) => {
      NS.audio.stopSpeech();
      currentRoute = routeKey;
      renderLansiaShell(root, session, navParams);
    };

    root.querySelectorAll('[data-route]').forEach((b) => {
      b.onclick = () => navigate(b.getAttribute('data-route'));
    });

    const pageEl = root.querySelector('#lns-page');
    const viewModule = NS.views[navItem.view];
    await viewModule.render(pageEl, { session, navigate }, params);
  }

  async function bootRender() {
    const root = document.getElementById('app');
    const user = await NS.auth.getCurrentUser();
    if (!user) {
      document.body.classList.remove('portal-lansia', 'elderly-large-text');
      NS.views.login.render(root, () => {
        currentRoute = 'dashboard';
        bootRender();
      });
      return;
    }

    if (user.role === 'petugas') {
      await renderPetugasShell(root, user);
    } else {
      await renderLansiaShell(root, user);
    }
  }

  async function init() {
    try {
      await NS.db.open();
      await NS.seed.ensureSeeded();
      await bootRender();
    } catch (err) {
      const root = document.getElementById('app');
      root.innerHTML = `
        <div class="boot-loader">
          <div class="alert-box merah" style="max-width:520px;">
            <strong>Terjadi kesalahan saat memuat SILANSIA:</strong><br>
            ${NS.utils.escapeHtml(err.message || err)}
          </div>
        </div>
      `;
    }
  }

  window.addEventListener('DOMContentLoaded', init);
})();
