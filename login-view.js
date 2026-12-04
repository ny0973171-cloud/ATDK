(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  function render(container, onAuthenticated) {
    let activeRole = 'lansia';

    const draw = () => {
      container.innerHTML = `
        <div class="login-shell">
          <section class="login-hero">
            <div>
              <div class="login-brand">
                <div class="brand-mark">SL</div>
                <div>
                  <div style="font-weight:800;font-size:1.2rem;letter-spacing:0.03em;">SILANSIA</div>
                  <div style="font-size:0.85rem;opacity:0.85;">Sistem Informasi Lansia &amp; Posbindu Terpadu</div>
                </div>
              </div>
              <div style="margin-top:42px;">
                <h1>Pendamping Sehat Lansia &amp; Layanan Posbindu Digital</h1>
                <p class="hero-sub">
                  Menghubungkan pencatatan klinis petugas Posbindu dengan pemantauan kesehatan mandiri (Self-Care),
                  edukasi video &amp; musik relaksasi, serta latihan kognitif untuk lansia.
                </p>
              </div>
              <div class="hero-highlights">
                <div class="hero-item">
                  <span style="font-size:1.3rem;">🩺</span>
                  <div>
                    <strong>Portal Petugas Posbindu</strong>
                    <span>Input TTV, Gula Darah, Asam Urat, Kolesterol, Jadwal Posbindu, Tindak Lanjut, serta Ekspor PDF &amp; Excel (.xlsx) otomatis.</span>
                  </div>
                </div>
                <div class="hero-item">
                  <span style="font-size:1.3rem;">💚</span>
                  <div>
                    <strong>Portal Lansia Ramah Pengguna</strong>
                    <span>Masuk cukup dengan Nama, Tanggal Lahir, dan Alamat. Pantau hasil pemeriksaan, Self-Care &amp; Pola Makan, Video Latihan ROM/Senam, Asah Otak, dan Keamanan Rumah.</span>
                  </div>
                </div>
              </div>
            </div>
            <div style="font-size:0.82rem;opacity:0.8;margin-top:24px;">
              Berjalan 100% mandiri di perangkat Anda dengan standar skrining Posbindu PTM &amp; SKILAS Kemenkes RI.
            </div>
          </section>

          <section class="login-panel">
            <div class="login-card">
              <div style="margin-bottom:20px;">
                <h2 style="margin:0 0 6px;font-size:1.5rem;">Selamat Datang</h2>
                <p style="margin:0;color:var(--color-text-muted);font-size:0.95rem;">
                  Pilih peran Anda untuk masuk ke SILANSIA.
                </p>
              </div>

              <div class="tab-bar" style="width:100%;margin-bottom:22px;">
                <button type="button" class="tab-btn ${activeRole === 'lansia' ? 'active' : ''}" data-role="lansia" style="flex:1;">
                  👵 Masuk sebagai Lansia
                </button>
                <button type="button" class="tab-btn ${activeRole === 'petugas' ? 'active' : ''}" data-role="petugas" style="flex:1;">
                  🩺 Masuk sebagai Petugas
                </button>
              </div>

              ${activeRole === 'lansia' ? `
                <form id="form-login-lansia" class="stack-md">
                  <div class="alert-box info">
                    Masuk dengan mudah cukup menggunakan <strong>Nama, Tanggal Lahir, dan Alamat</strong> Anda yang terdaftar di Posbindu.
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="lns-nama">Nama Lengkap</label>
                    <input class="form-input" id="lns-nama" type="text" placeholder="Contoh: Siti Aminah" required autocomplete="name" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="lns-tgl-lahir">Tanggal Lahir</label>
                    <input class="form-input" id="lns-tgl-lahir" type="date" required autocomplete="bday" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="lns-alamat">Alamat Rumah</label>
                    <input class="form-input" id="lns-alamat" type="text" placeholder="Contoh: Jl. Melati No. 12" required />
                    <span class="form-hint">Bisa ketik nama jalan/gang sesuai data Posbindu Anda.</span>
                  </div>
                  <div id="login-error" class="alert-box merah hidden"></div>
                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
                    Masuk ke Halaman Lansia
                  </button>
                  <div class="row-wrap" style="justify-content:space-between;padding-top:6px;">
                    <span class="form-hint">Akun uji cepat:</span>
                    <button type="button" class="btn btn-soft btn-sm" id="demo-lansia-1">Isi: Siti Aminah (12-04-1958)</button>
                    <button type="button" class="btn btn-soft btn-sm" id="demo-lansia-2">Isi: Slamet Raharjo (05-08-1956)</button>
                  </div>
                </form>
              ` : `
                <form id="form-login-petugas" class="stack-md">
                  <div class="form-group">
                    <label class="form-label" for="ptg-user">Username Petugas</label>
                    <input class="form-input" id="ptg-user" type="text" placeholder="Masukkan username" required autocomplete="username" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="ptg-pass">Kata Sandi</label>
                    <input class="form-input" id="ptg-pass" type="password" placeholder="Masukkan kata sandi" required autocomplete="current-password" />
                  </div>
                  <div id="login-error" class="alert-box merah hidden"></div>
                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
                    Masuk ke Dashboard Petugas
                  </button>
                  <div class="row-wrap" style="justify-content:space-between;padding-top:6px;">
                    <span class="form-hint">Demo: <code>petugas1</code> / <code>silansia</code></span>
                    <button type="button" class="btn btn-soft btn-sm" id="demo-petugas">Isi Akun Demo Petugas</button>
                  </div>
                </form>
              `}
            </div>
          </section>
        </div>
      `;

      container.querySelectorAll('[data-role]').forEach((btn) => {
        btn.onclick = () => {
          activeRole = btn.getAttribute('data-role');
          draw();
        };
      });

      const showErr = (msg) => {
        const box = container.querySelector('#login-error');
        if (box) {
          box.textContent = msg;
          box.classList.remove('hidden');
        }
      };

      if (activeRole === 'lansia') {
        const form = container.querySelector('#form-login-lansia');
        container.querySelector('#demo-lansia-1').onclick = () => {
          container.querySelector('#lns-nama').value = 'Siti Aminah';
          container.querySelector('#lns-tgl-lahir').value = '1958-04-12';
          container.querySelector('#lns-alamat').value = 'Jl. Melati No. 12';
        };
        container.querySelector('#demo-lansia-2').onclick = () => {
          container.querySelector('#lns-nama').value = 'Slamet Raharjo';
          container.querySelector('#lns-tgl-lahir').value = '1956-08-05';
          container.querySelector('#lns-alamat').value = 'Jl. Kenanga No. 05';
        };
        form.onsubmit = async (e) => {
          e.preventDefault();
          try {
            const session = await NS.auth.loginLansia({
              nama: container.querySelector('#lns-nama').value,
              tanggalLahir: container.querySelector('#lns-tgl-lahir').value,
              alamat: container.querySelector('#lns-alamat').value
            });
            NS.ui.toast(`Selamat datang, ${session.nama}!`, 'success');
            onAuthenticated(session);
          } catch (err) {
            showErr(err.message);
          }
        };
      } else {
        const form = container.querySelector('#form-login-petugas');
        container.querySelector('#demo-petugas').onclick = () => {
          container.querySelector('#ptg-user').value = 'petugas1';
          container.querySelector('#ptg-pass').value = 'silansia';
        };
        form.onsubmit = async (e) => {
          e.preventDefault();
          try {
            const session = await NS.auth.loginPetugas(
              container.querySelector('#ptg-user').value,
              container.querySelector('#ptg-pass').value
            );
            NS.ui.toast(`Berhasil masuk sebagai ${session.nama}`, 'success');
            onAuthenticated(session);
          } catch (err) {
            showErr(err.message);
          }
        };
      }
    };

    draw();
  }

  NS.views = NS.views || {};
  NS.views.login = { render };
})();
