(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});
  const SESSION_KEY = 'silansia_session_v1';

  async function hashText(text) {
    const raw = String(text || '');
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const buf = new TextEncoder().encode(raw);
        const digest = await window.crypto.subtle.digest('SHA-256', buf);
        return Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      } catch (_err) {
        // Fallback for non-secure context (e.g. file://)
      }
    }
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < raw.length; i += 1) {
      const ch = raw.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  function saveSession(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_e) {
      return null;
    }
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  async function loginPetugas(username, password) {
    const uname = NS.utils.normalizeText(username);
    if (!uname || !password) {
      throw new Error('Username dan kata sandi wajib diisi.');
    }
    const allPetugas = await NS.db.getAll('users_petugas');
    const user = allPetugas.find((u) => NS.utils.normalizeText(u.username) === uname);
    if (!user) {
      throw new Error('Akun petugas tidak ditemukan.');
    }
    const pwdHash = await hashText(password);
    if (user.passwordHash !== pwdHash) {
      throw new Error('Kata sandi petugas salah.');
    }
    const session = {
      role: 'petugas',
      userId: user.id,
      nama: user.nama,
      jabatan: user.jabatan,
      puskesmas: user.puskesmas,
      loginAt: new Date().toISOString()
    };
    saveSession(session);
    return session;
  }

  async function loginLansia({ nama, tanggalLahir, alamat }) {
    const normNama = NS.utils.normalizeText(nama);
    const dob = String(tanggalLahir || '').trim().slice(0, 10);
    const normAlamat = NS.utils.normalizeText(alamat);

    if (!normNama || !/^\d{4}-\d{2}-\d{2}$/.test(dob) || !normAlamat) {
      throw new Error('Mohon lengkapi Nama, Tanggal Lahir, dan Alamat untuk masuk.');
    }

    const profiles = await NS.db.getAll('lansia_profiles');
    const activeProfiles = profiles.filter((p) => p.statusAktif !== false);

    // Cocokkan berdasarkan nama, tanggal lahir (persis YYYY-MM-DD), dan alamat
    const exactMatch = activeProfiles.find((p) => {
      const pNama = NS.utils.normalizeText(p.nama);
      const pDob = String(p.tanggalLahir || '').trim().slice(0, 10);
      const pAlamat = NS.utils.normalizeText(p.alamat);

      const namaCocok = pNama === normNama || (normNama.length >= 4 && pNama.includes(normNama));
      const dobCocok = pDob === dob;
      const alamatCocok =
        pAlamat === normAlamat ||
        (normAlamat.length >= 3 && pAlamat.includes(normAlamat)) ||
        (pAlamat.length >= 3 && normAlamat.includes(pAlamat));

      return namaCocok && dobCocok && alamatCocok;
    });

    if (!exactMatch) {
      throw new Error('Data lansia tidak ditemukan. Periksa kembali Nama, Tanggal Lahir, dan Alamat Anda, atau hubungi Petugas Posbindu.');
    }

    const session = {
      role: 'lansia',
      userId: exactMatch.id,
      nama: exactMatch.nama,
      tanggalLahir: exactMatch.tanggalLahir,
      usia: NS.utils.calcAge(exactMatch.tanggalLahir, exactMatch.usia),
      alamat: exactMatch.alamat,
      posbindu: exactMatch.posbindu,
      loginAt: new Date().toISOString()
    };
    saveSession(session);
    return session;
  }

  async function getCurrentUser() {
    const sess = getSession();
    if (!sess) return null;
    if (sess.role === 'petugas') {
      const u = await NS.db.getById('users_petugas', sess.userId);
      return u ? { ...sess, profile: u } : null;
    }
    if (sess.role === 'lansia') {
      const p = await NS.db.getById('lansia_profiles', sess.userId);
      return p ? { ...sess, profile: p } : null;
    }
    return null;
  }

  NS.auth = {
    hashText,
    getSession,
    logout,
    loginPetugas,
    loginLansia,
    getCurrentUser
  };
})();
