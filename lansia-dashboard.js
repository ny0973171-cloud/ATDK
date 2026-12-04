(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  async function render(container, ctx) {
    const lid = ctx.session.userId;
    const [lansia, exams, jadwals, scLogs, meds, tlList, cogScores, foodLogs, safetyLogs] = await Promise.all([
      NS.db.getById('lansia_profiles', lid),
      NS.db.getByIndex('pemeriksaan', 'lansiaId', lid),
      NS.db.getAll('jadwal_posbindu'),
      NS.db.getByIndex('self_care_logs', 'lansiaId', lid),
      NS.db.getByIndex('medications', 'lansiaId', lid),
      NS.db.getByIndex('tindak_lanjut', 'lansiaId', lid),
      NS.db.getByIndex('cognitive_scores', 'lansiaId', lid),
      NS.db.getByIndex('food_logs', 'lansiaId', lid),
      NS.db.getByIndex('home_safety', 'lansiaId', lid)
    ]);

    const sortedExams = [...exams].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
    const latestExam = sortedExams[0];

    const today = NS.utils.todayISO();
    const todaySc = scLogs.find((s) => s.tanggal === today);
    const checklist = todaySc?.checklist || {};
    const doneCount = Object.values(checklist).filter(Boolean).length;
    const scPct = Math.round((doneCount / 6) * 100);

    const todayFood = foodLogs.find((f) => f.tanggal === today);
    const dietEval = NS.clinical.evaluateDailyDiet(todayFood?.items || [], lansia?.riwayatPenyakit || []);
    const latestSafety = [...safetyLogs].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0];
    const safetyEval = NS.clinical.evaluateHomeSafety(latestSafety?.checklist || {});

    const upcomingJadwal = jadwals
      .filter((j) => j.status !== 'selesai')
      .sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || ''))[0];

    const pendingTl = tlList.filter((t) => t.status !== 'selesai');
    const usia = lansia?.usia || NS.utils.calcAge(lansia?.tanggalLahir, ctx.session.usia);

    container.innerHTML = `
      <div class="stack-lg">
        <div class="elderly-banner">
          <div>
            <div style="font-size:0.95rem;opacity:0.9;">Selamat Datang di SILANSIA</div>
            <h1 style="margin:4px 0 6px;font-size:var(--text-2xl);">Halo, ${NS.utils.escapeHtml(lansia?.nama || ctx.session.nama)} 👋</h1>
            <div style="font-size:var(--text-base);opacity:0.95;">
              Usia ${usia} Tahun • ${NS.utils.escapeHtml(lansia?.alamat || ctx.session.alamat)} • ${NS.utils.escapeHtml(lansia?.posbindu || '')}
            </div>
          </div>
          <button type="button" class="btn btn-lg" style="background:#ffffff;color:#0f766e;" id="lns-go-results">
            📋 Lihat Hasil Pemeriksaan
          </button>
        </div>

        <div class="grid-3">
          <div class="card stack-sm" style="border-top:5px solid var(--color-primary);">
            <div class="kpi-label">Kondisi Skrining Terakhir</div>
            ${latestExam ? `
              <div style="margin:4px 0;">${NS.ui.statusBadge(latestExam.statusRisiko, latestExam.klasifikasi?.overallLabel)}</div>
              <div style="font-size:var(--text-sm);color:var(--color-text-secondary);">
                Diperiksa ${NS.utils.formatDateID(latestExam.tanggal)}<br>
                Tensi: <strong>${latestExam.ttv?.sistolik || '-'}/${latestExam.ttv?.diastolik || '-'} mmHg</strong> •
                Gula: <strong>${latestExam.lab?.gulaDarah || '-'} mg/dL</strong>
              </div>
              <button type="button" class="btn btn-soft" id="card-btn-exam">Buka Detail Hasil</button>
            ` : `
              <p style="color:var(--color-text-muted);">Belum ada hasil pemeriksaan dari petugas.</p>
            `}
          </div>

          <div class="card stack-sm" style="border-top:5px solid #16a34a;">
            <div class="kpi-label">Self-Care Hari Ini</div>
            <div class="kpi-value" style="font-size:var(--text-xl);">${doneCount} dari 6 Kebiasaan Sehat</div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${scPct}%;"></div>
            </div>
            <div style="font-size:var(--text-sm);color:var(--color-text-secondary);">
              Obat terdaftar aktif: <strong>${meds.filter((m) => m.aktif !== false).length} obat</strong>
            </div>
            <button type="button" class="btn btn-soft" id="card-btn-sc">Isi Self-Care Harian</button>
          </div>

          <div class="card stack-sm" style="border-top:5px solid var(--color-accent);">
            <div class="kpi-label">Pola Makan &amp; Keamanan Rumah</div>
            <div class="stack-sm">
              <div>
                <div style="font-size:var(--text-xs);color:var(--color-text-muted);">Pola Makan Hari Ini:</div>
                ${NS.ui.statusBadge(dietEval.status === 'sehat' ? 'hijau' : dietEval.status === 'cukup' ? 'kuning' : 'merah', dietEval.label)}
              </div>
              <div>
                <div style="font-size:var(--text-xs);color:var(--color-text-muted);">Keamanan Rumah (Cegah Jatuh):</div>
                ${latestSafety
                  ? NS.ui.statusBadge(safetyEval.status, `${safetyEval.skor}% (${safetyEval.amanCount}/${safetyEval.total} Aman)`)
                  : `<span class="badge badge-neutral">Belum Diisi</span>`}
              </div>
            </div>
            <div class="row-wrap" style="margin-top:auto;">
              <button type="button" class="btn btn-soft btn-sm" id="card-btn-diet">Isi Pola Makan</button>
              <button type="button" class="btn btn-soft btn-sm" id="card-btn-safety">Cek Rumah</button>
            </div>
          </div>
        </div>

        ${upcomingJadwal ? `
          <div class="card row-between" style="border-left:5px solid var(--color-primary);">
            <div>
              <div class="kpi-label">Jadwal Posbindu Terdekat</div>
              <strong style="font-size:var(--text-base);">${NS.utils.escapeHtml(upcomingJadwal.judul)}</strong>
              <div style="font-size:var(--text-sm);color:var(--color-text-secondary);">
                📅 ${NS.utils.formatDateID(upcomingJadwal.tanggal)} (${upcomingJadwal.waktuMulai}) • 📍 ${NS.utils.escapeHtml(upcomingJadwal.lokasi)}
              </div>
            </div>
            <span class="badge badge-info">Asah Otak: ${cogScores.length}x</span>
          </div>
        ` : ''}

        ${pendingTl.length > 0 ? `
          <div class="alert-box kuning">
            <strong>📌 Pesan Tindak Lanjut dari Petugas:</strong>
            <ul style="margin:6px 0 0;padding-left:20px;">
              ${pendingTl.map((t) => `<li><strong>${NS.utils.escapeHtml(t.judul)}</strong> — ${NS.utils.escapeHtml(t.deskripsi)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <div class="card">
          <h2 class="card-title" style="margin-bottom:14px;">Menu Utama Lansia</h2>
          <div class="grid-4">
            <button type="button" class="btn btn-primary btn-lg" style="flex-direction:column;height:auto;padding:20px;" data-nav="selfcare">
              <span style="font-size:1.8rem;">💚</span>
              <span>Self-Care &amp; Makan</span>
              <small style="font-weight:400;opacity:0.9;">Maintenance, Obat, Pola Makan</small>
            </button>
            <button type="button" class="btn btn-accent btn-lg" style="flex-direction:column;height:auto;padding:20px;" data-nav="edukasi">
              <span style="font-size:1.8rem;">🎬</span>
              <span>Video ROM &amp; Senam</span>
              <small style="font-weight:400;opacity:0.9;">Gambar, Audio &amp; Musik</small>
            </button>
            <button type="button" class="btn btn-lg" style="background:#7c3aed;color:#fff;flex-direction:column;height:auto;padding:20px;" data-nav="games">
              <span style="font-size:1.8rem;">🧠</span>
              <span>Asah Otak Kognitif</span>
              <small style="font-weight:400;opacity:0.9;">Gambar, Suara &amp; Voice Note</small>
            </button>
            <button type="button" class="btn btn-secondary btn-lg" style="flex-direction:column;height:auto;padding:20px;" data-nav="keamanan">
              <span style="font-size:1.8rem;">🏡</span>
              <span>Keamanan Rumah</span>
              <small style="font-weight:400;color:var(--color-text-muted);">Checklist Cegah Jatuh</small>
            </button>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#lns-go-results').onclick = () => ctx.navigate('pemeriksaan');
    const cExam = container.querySelector('#card-btn-exam');
    if (cExam) cExam.onclick = () => ctx.navigate('pemeriksaan');
    container.querySelector('#card-btn-sc').onclick = () => ctx.navigate('selfcare');
    container.querySelector('#card-btn-diet').onclick = () => ctx.navigate('selfcare', { initialTab: 'polamakan' });
    container.querySelector('#card-btn-safety').onclick = () => ctx.navigate('keamanan');
    container.querySelectorAll('[data-nav]').forEach((b) => {
      b.onclick = () => ctx.navigate(b.getAttribute('data-nav'));
    });
  }

  NS.views = NS.views || {};
  NS.views.lansiaDashboard = { render };
})();
