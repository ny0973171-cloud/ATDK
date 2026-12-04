(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  const HABITS = [
    { key: 'air', icon: '💧', title: 'Minum Air Putih 6–8 Gelas', desc: 'Menjaga ginjal dan mencegah dehidrasi.' },
    { key: 'obat', icon: '💊', title: 'Minum Obat Sesuai Jadwal', desc: 'Patuh minum obat rutin dari dokter/petugas.' },
    { key: 'gerak', icon: '🚶', title: 'Aktivitas Fisik / Senam 20 Menit', desc: 'Jalan santai atau peregangan sendi ringan.' },
    { key: 'sayur', icon: '🥬', title: 'Makan Sayur &amp; Buah Hari Ini', desc: 'Membantu menjaga gula darah dan pencernaan.' },
    { key: 'tidur', icon: '😴', title: 'Istirahat &amp; Tidur Cukup (6–8 Jam)', desc: 'Memulihkan tenaga dan menjaga tekanan darah.' },
    { key: 'rendahGaramGula', icon: '🧂', title: 'Batasi Garam, Gula &amp; Gorengan', desc: 'Melindungi jantung dan pembuluh darah.' }
  ];

  async function render(container, ctx, params = {}) {
    let activeTab = params.initialTab || 'maintenance';
    const lid = ctx.session.userId;

    const draw = async () => {
      const today = NS.utils.todayISO();
      const [lansiaProfile, scLogs, meds, exams, tlList, foodLogs] = await Promise.all([
        NS.db.getById('lansia_profiles', lid),
        NS.db.getByIndex('self_care_logs', 'lansiaId', lid),
        NS.db.getByIndex('medications', 'lansiaId', lid),
        NS.db.getByIndex('pemeriksaan', 'lansiaId', lid),
        NS.db.getByIndex('tindak_lanjut', 'lansiaId', lid),
        NS.db.getByIndex('food_logs', 'lansiaId', lid)
      ]);

      const todayId = `sc_${lid}_${today}`;
      const todayLog = scLogs.find((s) => s.id === todayId) || {
        id: todayId,
        lansiaId: lid,
        tanggal: today,
        checklist: { air: false, obat: false, gerak: false, sayur: false, tidur: false, rendahGaramGula: false },
        monitoring: { tdSistolik: '', tdDiastolik: '', bb: '', keluhan: '', skalaNyeri: 1, kualitasTidur: 'Nyenyak' }
      };

      const todayFoodId = `food_${lid}_${today}`;
      const todayFood = foodLogs.find((f) => f.id === todayFoodId) || {
        id: todayFoodId,
        lansiaId: lid,
        tanggal: today,
        items: []
      };
      const dietEval = NS.clinical.evaluateDailyDiet(todayFood.items || [], lansiaProfile?.riwayatPenyakit || []);

      const sortedLogs = [...scLogs].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
      const latestExam = [...exams].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0];

      const doneCount = HABITS.filter((h) => todayLog.checklist?.[h.key]).length;
      const pct = Math.round((doneCount / HABITS.length) * 100);

      container.innerHTML = `
        <div class="stack-lg">
          <div>
            <h1 style="margin:0;font-size:var(--text-2xl);">Self-Care Kesehatan Mandiri</h1>
            <p style="margin:4px 0 0;color:var(--color-text-secondary);">
              Kelola kebiasaan sehat harian (Maintenance), pantau kondisi tubuh (Monitoring), dan atur jadwal obat serta diet (Manajemen).
            </p>
          </div>

          <div class="tab-bar" style="width:100%;">
            <button type="button" class="tab-btn ${activeTab === 'maintenance' ? 'active' : ''}" data-sc-tab="maintenance" style="flex:1;">
              1. Maintenance
            </button>
            <button type="button" class="tab-btn ${activeTab === 'monitoring' ? 'active' : ''}" data-sc-tab="monitoring" style="flex:1;">
              2. Monitoring
            </button>
            <button type="button" class="tab-btn ${activeTab === 'manajemen' ? 'active' : ''}" data-sc-tab="manajemen" style="flex:1;">
              3. Manajemen Obat
            </button>
            <button type="button" class="tab-btn ${activeTab === 'polamakan' ? 'active' : ''}" data-sc-tab="polamakan" style="flex:1;">
              4. Pola Makan (${dietEval.status === 'sehat' ? 'Sehat' : dietEval.status === 'cukup' ? 'Cukup' : 'Cek'})
            </button>
          </div>

          ${activeTab === 'maintenance' ? `
            <div class="card stack-md">
              <div class="row-between">
                <div>
                  <h2 class="card-title">Daftar Kebiasaan Sehat Hari Ini (${NS.utils.formatDateID(today)})</h2>
                  <p style="margin:4px 0 0;color:var(--color-text-muted);">Ketuk kotak kebiasaan di bawah bila sudah Anda lakukan hari ini.</p>
                </div>
                <span class="badge ${pct >= 80 ? 'badge-hijau' : pct >= 50 ? 'badge-kuning' : 'badge-info'}" style="font-size:var(--text-sm);padding:8px 14px;">
                  ${doneCount} / ${HABITS.length} Selesai (${pct}%)
                </span>
              </div>

              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%;"></div>
              </div>

              <div class="grid-2">
                ${HABITS.map((h) => {
                  const checked = Boolean(todayLog.checklist?.[h.key]);
                  return `
                    <label class="checklist-item ${checked ? 'checked' : ''}">
                      <div style="display:flex;align-items:center;gap:12px;">
                        <span style="font-size:1.8rem;">${h.icon}</span>
                        <div>
                          <div style="font-weight:700;">${h.title}</div>
                          <div style="font-size:var(--text-xs);color:var(--color-text-secondary);">${h.desc}</div>
                        </div>
                      </div>
                      <input type="checkbox" data-habit="${h.key}" ${checked ? 'checked' : ''} style="width:26px;height:26px;accent-color:var(--color-primary);cursor:pointer;" />
                    </label>
                  `;
                }).join('')}
              </div>

              <div style="border-top:1px solid var(--color-border);padding-top:14px;">
                <h3 style="margin:0 0 10px;font-size:var(--text-base);">Riwayat Konsistensi Maintenance Terakhir</h3>
                <div class="row-wrap">
                  ${sortedLogs.slice(0, 7).map((l) => {
                    const cnt = HABITS.filter((h) => l.checklist?.[h.key]).length;
                    return `<span class="badge ${cnt >= 5 ? 'badge-hijau' : cnt >= 3 ? 'badge-kuning' : 'badge-neutral'}">${NS.utils.formatDateID(l.tanggal)}: ${cnt}/6</span>`;
                  }).join('') || '<span style="color:var(--color-text-muted);">Belum ada riwayat sebelumnya.</span>'}
                </div>
              </div>
            </div>
          ` : ''}

          ${activeTab === 'monitoring' ? `
            <div class="grid-2" style="align-items:start;">
              <form id="form-monitoring" class="card stack-md">
                <h2 class="card-title">Catat Kondisi Mandiri Hari Ini</h2>
                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label">Tekanan Darah Atas (Sistolik)</label>
                    <input class="form-input" name="tdSistolik" type="number" placeholder="Mis. 130" value="${todayLog.monitoring?.tdSistolik || ''}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Tekanan Darah Bawah (Diastolik)</label>
                    <input class="form-input" name="tdDiastolik" type="number" placeholder="Mis. 80" value="${todayLog.monitoring?.tdDiastolik || ''}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Berat Badan (kg)</label>
                    <input class="form-input" name="bb" type="number" step="0.1" placeholder="Mis. 60" value="${todayLog.monitoring?.bb || ''}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Kualitas Tidur</label>
                    <select class="form-select" name="kualitasTidur">
                      ${['Nyenyak', 'Cukup', 'Kurang Nyenyak', 'Sulit Tidur'].map((q) => `
                        <option value="${q}" ${todayLog.monitoring?.kualitasTidur === q ? 'selected' : ''}>${q}</option>
                      `).join('')}
                    </select>
                  </div>
                  <div class="form-group full">
                    <label class="form-label">Skala Nyeri / Pusing (1 = Sangat Nyaman, 5 = Berat)</label>
                    <select class="form-select" name="skalaNyeri">
                      <option value="1" ${Number(todayLog.monitoring?.skalaNyeri) === 1 ? 'selected' : ''}>1 - Sangat Nyaman / Tidak Ada Nyeri</option>
                      <option value="2" ${Number(todayLog.monitoring?.skalaNyeri) === 2 ? 'selected' : ''}>2 - Pegal Ringan</option>
                      <option value="3" ${Number(todayLog.monitoring?.skalaNyeri) === 3 ? 'selected' : ''}>3 - Nyeri Sedang</option>
                      <option value="4" ${Number(todayLog.monitoring?.skalaNyeri) === 4 ? 'selected' : ''}>4 - Cukup Mengganggu</option>
                      <option value="5" ${Number(todayLog.monitoring?.skalaNyeri) === 5 ? 'selected' : ''}>5 - Berat (Segera Hubungi Petugas)</option>
                    </select>
                  </div>
                  <div class="form-group full">
                    <label class="form-label">Keluhan / Catatan Perasaan Hari Ini</label>
                    <textarea class="form-textarea" name="keluhan" placeholder="Mis. Lutut agak pegal saat bangun pagi, nafsu makan baik...">${NS.utils.escapeHtml(todayLog.monitoring?.keluhan || '')}</textarea>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary btn-lg">Simpan Catatan Monitoring</button>
              </form>

              <div class="card stack-md">
                <h2 class="card-title">Riwayat Pantauan Mandiri Anda</h2>
                ${sortedLogs.length === 0 ? `<p style="color:var(--color-text-muted);">Belum ada catatan monitoring mandiri.</p>` : `
                  <div class="stack-sm">
                    ${sortedLogs.slice(0, 6).map((l) => {
                      const m = l.monitoring || {};
                      return `
                        <div style="padding:12px;border:1px solid var(--color-border);border-radius:var(--radius-sm);background:var(--color-surface-muted);">
                          <div class="row-between">
                            <strong>${NS.utils.formatDateID(l.tanggal)}</strong>
                            <span class="badge ${Number(m.skalaNyeri) >= 4 ? 'badge-merah' : 'badge-hijau'}">Nyeri: ${m.skalaNyeri || 1}/5</span>
                          </div>
                          <div style="font-size:var(--text-sm);margin-top:4px;">
                            Tensi Rumah: <strong>${m.tdSistolik || '-'}/${m.tdDiastolik || '-'} mmHg</strong> • BB: <strong>${m.bb || '-'} kg</strong> • Tidur: ${NS.utils.escapeHtml(m.kualitasTidur || '-')}
                          </div>
                          ${m.keluhan ? `<div style="font-size:var(--text-xs);color:var(--color-text-secondary);margin-top:4px;">"${NS.utils.escapeHtml(m.keluhan)}"</div>` : ''}
                        </div>
                      `;
                    }).join('')}
                  </div>
                `}
              </div>
            </div>
          ` : ''}

          ${activeTab === 'manajemen' ? `
            <div class="grid-2" style="align-items:start;">
              <div class="card stack-md">
                <div class="row-between">
                  <h2 class="card-title">Jadwal Minum Obat Hari Ini</h2>
                  <button type="button" class="btn btn-soft btn-sm" id="btn-add-med">+ Tambah Obat</button>
                </div>
                ${meds.length === 0 ? `<p style="color:var(--color-text-muted);">Belum ada daftar obat tercatat. Anda dapat menambahkannya sendiri.</p>` : `
                  <div class="stack-sm">
                    ${meds.map((m) => {
                      const takenToday = (m.logKepatuhan && m.logKepatuhan[today]) || [];
                      return `
                        <div style="padding:14px;border:1.5px solid var(--color-border);border-radius:var(--radius-md);">
                          <div class="row-between">
                            <strong style="font-size:var(--text-lg);">💊 ${NS.utils.escapeHtml(m.namaObat)}</strong>
                            <span class="badge badge-info">${NS.utils.escapeHtml(m.dosis)}</span>
                          </div>
                          <div style="font-size:var(--text-sm);color:var(--color-text-secondary);margin:4px 0 10px;">
                            ${NS.utils.escapeHtml(m.aturanMinum || '')}
                          </div>
                          <div class="row-wrap">
                            ${(m.jadwalWaktu || ['pagi']).map((w) => {
                              const isTaken = takenToday.includes(w);
                              return `
                                <button type="button" class="btn ${isTaken ? 'btn-primary' : 'btn-secondary'}" data-med-id="${m.id}" data-med-time="${w}">
                                  ${isTaken ? '✅' : '⬜'} Jadwal ${w.charAt(0).toUpperCase() + w.slice(1)}
                                </button>
                              `;
                            }).join('')}
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                `}
              </div>

              <div class="stack-md">
                <div class="card stack-sm">
                  <h2 class="card-title">Anjuran Diet &amp; Gaya Hidup Pribadi</h2>
                  ${latestExam && Array.isArray(latestExam.klasifikasi?.anjuranDiet) ? `
                    <p style="margin:0;font-size:var(--text-sm);color:var(--color-text-muted);">
                      Disesuaikan dengan hasil pemeriksaan tanggal ${NS.utils.formatDateID(latestExam.tanggal)}:
                    </p>
                    <ul style="margin:6px 0 0;padding-left:20px;display:grid;gap:8px;">
                      ${latestExam.klasifikasi.anjuranDiet.map((a) => `<li>${NS.utils.escapeHtml(a)}</li>`).join('')}
                    </ul>
                  ` : `<p style="color:var(--color-text-muted);">Makan gizi seimbang, perbanyak sayur/buah, dan cukup minum air putih.</p>`}
                </div>

                <div class="card stack-sm">
                  <h2 class="card-title">Rencana Tindak Lanjut dari Petugas</h2>
                  ${tlList.length === 0 ? `<p style="color:var(--color-text-muted);">Tidak ada catatan tindak lanjut khusus saat ini.</p>` : `
                    <div class="stack-sm">
                      ${tlList.map((t) => `
                        <div class="alert-box ${t.status === 'selesai' ? 'hijau' : 'kuning'}">
                          <strong>${NS.utils.escapeHtml(t.judul)}</strong>
                          <div>${NS.utils.escapeHtml(t.deskripsi)}</div>
                          <small>Target: ${NS.utils.formatDateID(t.targetTanggal)} • Status: ${NS.utils.escapeHtml(t.status)}</small>
                        </div>
                      `).join('')}
                    </div>
                  `}
                </div>
              </div>
            </div>
          ` : ''}

          ${activeTab === 'polamakan' ? `
            <div class="grid-2" style="align-items:start;">
              <div class="card stack-md">
                <h2 class="card-title">🍽️ Masukkan Makanan yang Dikonsumsi Hari Ini</h2>
                <p style="margin:0;font-size:var(--text-sm);color:var(--color-text-secondary);">
                  Pilih makanan dari daftar di bawah atau ketik makanan Anda sendiri untuk mengetahui apakah pola makan hari ini sudah <strong>Sehat</strong> atau <strong>Kurang Sehat</strong> sesuai pedoman <strong>Isi Piringku Kemenkes RI</strong>.
                </p>

                <div class="form-group">
                  <label class="form-label" for="food-waktu">Waktu Makan</label>
                  <select class="form-select" id="food-waktu">
                    <option value="Pagi">Sarapan Pagi</option>
                    <option value="Siang">Makan Siang</option>
                    <option value="Malam">Makan Malam</option>
                    <option value="Camilan">Camilan / Minuman</option>
                  </select>
                </div>

                <div>
                  <div class="form-label" style="margin-bottom:8px;">Pilih Cepat Menu Harian (Ketuk untuk Menambahkan):</div>
                  <div class="row-wrap">
                    ${NS.clinical.FOOD_CATALOG.map((item) => `
                      <button type="button" class="btn btn-sm ${item.tag === 'sehat' ? 'btn-soft' : item.tag === 'kurang' ? 'btn-secondary' : 'btn-secondary'}" data-quick-food="${item.id}" style="border-color:${item.tag === 'sehat' ? '#86efac' : item.tag === 'kurang' ? '#fca5a5' : '#cbd5e1'};">
                        ${item.tag === 'sehat' ? '🥗' : item.tag === 'kurang' ? '⚠️' : '🍚'} ${NS.utils.escapeHtml(item.nama)}
                      </button>
                    `).join('')}
                  </div>
                </div>

                <form id="form-custom-food" class="stack-sm" style="border-top:1px solid var(--color-border);padding-top:12px;">
                  <div class="form-label">Atau Ketik Makanan Lainnya:</div>
                  <div class="form-grid">
                    <input class="form-input" name="nama" placeholder="Mis. Tumis kangkung / Kue manis..." required />
                    <select class="form-select" name="tag">
                      <option value="sehat">Termasuk Sayur / Buah / Lauk Sehat</option>
                      <option value="netral">Makanan Pokok (Nasi/Roti/Kentang)</option>
                      <option value="kurang">Manis / Asin / Gorengan / Santan</option>
                    </select>
                  </div>
                  <button type="submit" class="btn btn-primary">+ Tambah ke Catatan Hari Ini</button>
                </form>
              </div>

              <div class="stack-md">
                <div class="card stack-md">
                  <div class="row-between">
                    <h2 class="card-title">Evaluasi Pola Makan Hari Ini</h2>
                    ${NS.ui.statusBadge(dietEval.status === 'sehat' ? 'hijau' : dietEval.status === 'cukup' ? 'kuning' : 'merah', dietEval.label)}
                  </div>

                  <div class="alert-box ${dietEval.status === 'sehat' ? 'hijau' : dietEval.status === 'cukup' ? 'kuning' : 'merah'}">
                    <strong>${NS.utils.escapeHtml(dietEval.ringkasan)}</strong>
                    ${dietEval.saran.length > 0 ? `
                      <ul style="margin:8px 0 0;padding-left:20px;display:grid;gap:4px;">
                        ${dietEval.saran.map((s) => `<li>${NS.utils.escapeHtml(s)}</li>`).join('')}
                      </ul>
                    ` : ''}
                  </div>

                  <button type="button" class="btn btn-soft" id="btn-speak-diet">🔊 Bacakan Evaluasi Gizi</button>

                  <div>
                    <h3 style="margin:0 0 8px;font-size:var(--text-base);">Daftar Makanan Hari Ini (${(todayFood.items || []).length})</h3>
                    ${(todayFood.items || []).length === 0 ? `<p style="color:var(--color-text-muted);">Belum ada makanan tercatat hari ini.</p>` : `
                      <div class="stack-sm">
                        ${(todayFood.items || []).map((it) => `
                          <div class="row-between" style="padding:10px 12px;border:1px solid var(--color-border);border-radius:var(--radius-sm);background:var(--color-surface-muted);">
                            <div>
                              <span class="badge badge-info">${NS.utils.escapeHtml(it.waktu)}</span>
                              <strong style="margin-left:6px;">${NS.utils.escapeHtml(it.nama)}</strong>
                              <span class="badge ${it.tag === 'sehat' ? 'badge-hijau' : it.tag === 'kurang' ? 'badge-merah' : 'badge-neutral'}" style="margin-left:6px;">
                                ${it.tag === 'sehat' ? 'Sehat' : it.tag === 'kurang' ? 'Batasi' : 'Cukup'}
                              </span>
                            </div>
                            <button type="button" class="btn btn-danger btn-sm" data-del-food="${it.id}">Hapus</button>
                          </div>
                        `).join('')}
                      </div>
                    `}
                  </div>
                </div>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      container.querySelectorAll('[data-sc-tab]').forEach((b) => {
        b.onclick = () => {
          activeTab = b.getAttribute('data-sc-tab');
          draw();
        };
      });

      if (activeTab === 'maintenance') {
        container.querySelectorAll('[data-habit]').forEach((chk) => {
          chk.onchange = async () => {
            const key = chk.getAttribute('data-habit');
            const updated = {
              ...todayLog,
              checklist: { ...(todayLog.checklist || {}), [key]: chk.checked }
            };
            await NS.db.put('self_care_logs', updated);
            NS.ui.toast('Catatan kebiasaan sehat disimpan!', 'success');
            draw();
          };
        });
      }

      if (activeTab === 'monitoring') {
        const form = container.querySelector('#form-monitoring');
        form.onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const updated = {
            ...todayLog,
            monitoring: {
              tdSistolik: NS.utils.toNum(fd.get('tdSistolik')),
              tdDiastolik: NS.utils.toNum(fd.get('tdDiastolik')),
              bb: NS.utils.toNum(fd.get('bb')),
              kualitasTidur: String(fd.get('kualitasTidur') || 'Cukup'),
              skalaNyeri: Number(fd.get('skalaNyeri') || 1),
              keluhan: String(fd.get('keluhan') || '').trim()
            }
          };
          await NS.db.put('self_care_logs', updated);
          NS.ui.toast('Catatan monitoring mandiri berhasil disimpan.', 'success');
          draw();
        };
      }

      if (activeTab === 'manajemen') {
        container.querySelectorAll('[data-med-id]').forEach((btn) => {
          btn.onclick = async () => {
            const medId = btn.getAttribute('data-med-id');
            const timeSlot = btn.getAttribute('data-med-time');
            const med = meds.find((x) => x.id === medId);
            if (!med) return;
            const logs = { ...(med.logKepatuhan || {}) };
            const dayList = new Set(logs[today] || []);
            if (dayList.has(timeSlot)) dayList.delete(timeSlot);
            else dayList.add(timeSlot);
            logs[today] = Array.from(dayList);
            await NS.db.put('medications', { ...med, logKepatuhan: logs });
            NS.ui.toast(`Status obat ${med.namaObat} (${timeSlot}) diperbarui.`, 'success');
            draw();
          };
        });

        container.querySelector('#btn-add-med').onclick = () => {
          NS.ui.openModal({
            title: 'Tambah Jadwal Obat Rutin',
            bodyHtml: `
              <form id="form-med" class="stack-md">
                <div class="form-group">
                  <label class="form-label">Nama Obat *</label>
                  <input class="form-input" name="namaObat" required placeholder="Mis. Amlodipine 5 mg" />
                </div>
                <div class="form-group">
                  <label class="form-label">Dosis *</label>
                  <input class="form-input" name="dosis" required placeholder="Mis. 1 tablet" />
                </div>
                <div class="form-group">
                  <label class="form-label">Waktu Minum</label>
                  <div class="row-wrap">
                    <label><input type="checkbox" name="waktu" value="pagi" checked /> Pagi</label>
                    <label><input type="checkbox" name="waktu" value="siang" /> Siang</label>
                    <label><input type="checkbox" name="waktu" value="malam" /> Malam</label>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Aturan Minum</label>
                  <input class="form-input" name="aturanMinum" placeholder="Sesudah makan" />
                </div>
                <button type="submit" class="btn btn-primary btn-lg">Simpan Obat</button>
              </form>
            `,
            onMount: (bodyEl) => {
              bodyEl.querySelector('#form-med').onsubmit = async (ev) => {
                ev.preventDefault();
                const fd = new FormData(ev.target);
                const waktus = fd.getAll('waktu');
                await NS.db.put('medications', {
                  id: NS.utils.uid('med'),
                  lansiaId: lid,
                  namaObat: String(fd.get('namaObat')).trim(),
                  dosis: String(fd.get('dosis')).trim(),
                  jadwalWaktu: waktus.length > 0 ? waktus : ['pagi'],
                  aturanMinum: String(fd.get('aturanMinum') || '').trim(),
                  aktif: true,
                  logKepatuhan: {}
                });
                NS.ui.closeModal();
                NS.ui.toast('Obat baru berhasil ditambahkan.', 'success');
                draw();
              };
            }
          });
        };
      }

      if (activeTab === 'polamakan') {
        const addFoodItem = async (entry) => {
          const items = [...(todayFood.items || []), { id: NS.utils.uid('fi'), ...entry }];
          await NS.db.put('food_logs', { ...todayFood, items });
          NS.ui.toast(`Ditambahkan: ${entry.nama}`, 'success');
          draw();
        };

        container.querySelectorAll('[data-quick-food]').forEach((btn) => {
          btn.onclick = () => {
            const catItem = NS.clinical.FOOD_CATALOG.find((c) => c.id === btn.getAttribute('data-quick-food'));
            if (!catItem) return;
            const waktu = container.querySelector('#food-waktu').value || 'Siang';
            addFoodItem({
              waktu,
              catalogId: catItem.id,
              nama: catItem.nama,
              kategori: catItem.kategori,
              tag: catItem.tag
            });
          };
        });

        container.querySelector('#form-custom-food').onsubmit = (ev) => {
          ev.preventDefault();
          const fd = new FormData(ev.target);
          const waktu = container.querySelector('#food-waktu').value || 'Siang';
          const tag = String(fd.get('tag') || 'netral');
          addFoodItem({
            waktu,
            catalogId: '',
            nama: String(fd.get('nama') || '').trim(),
            kategori: tag === 'sehat' ? 'sayur' : 'lainnya',
            tag
          });
        };

        container.querySelectorAll('[data-del-food]').forEach((btn) => {
          btn.onclick = async () => {
            const fid = btn.getAttribute('data-del-food');
            const items = (todayFood.items || []).filter((i) => i.id !== fid);
            await NS.db.put('food_logs', { ...todayFood, items });
            NS.ui.toast('Catatan makanan dihapus.', 'info');
            draw();
          };
        });

        container.querySelector('#btn-speak-diet').onclick = () => {
          const text = `${dietEval.label}. ${dietEval.ringkasan} ${dietEval.saran.join(' ')}`;
          NS.audio.speak(text);
        };
      }
    };

    await draw();
  }

  NS.views = NS.views || {};
  NS.views.lansiaSelfCare = { render };
})();
