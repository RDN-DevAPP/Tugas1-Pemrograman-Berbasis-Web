/**
 * ============================================================
 * SITTA – script.js
 * Fungsi : Logika DOM untuk semua halaman
 * Variabel data diambil dari js/data.js:
 *   - dataPengguna    → array data user
 *   - dataBahanAjar   → array data stok bahan ajar
 *   - dataTracking    → objek data tracking DO
 *   - dataRekapDO     → array rekap DO untuk dashboard
 * ============================================================
 */

/* ── Utilitas: Tampilkan Toast Notifikasi ── */
function showToast(message, type) {
  type = type || 'info';
  var container = document.getElementById('toast-container');
  if (!container) return;
  var icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.innerHTML = '<span>' + (icons[type] || 'ℹ️') + '</span><span>' + message + '</span>';
  container.appendChild(toast);
  // Hapus toast setelah 3.5 detik
  setTimeout(function () {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.transition = '.3s';
    setTimeout(function () { toast.remove(); }, 300);
  }, 3500);
}

/* ── Utilitas: Buka dan Tutup Modal ── */
function openModal(id) {
  var el = document.getElementById(id);
  if (el) { el.classList.add('show'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  var el = document.getElementById(id);
  if (el) { el.classList.remove('show'); document.body.style.overflow = ''; }
}

/* ── Utilitas: Format tanggal Indonesia ── */
function formatTanggal(dateStr) {
  if (!dateStr) return '-';
  var bulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];
  var d = new Date(dateStr);
  return d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
}

/* ── Sidebar Toggle ──
   - Desktop : hamburger memperkecil / memperbesar sidebar
   - Mobile  : hamburger membuka drawer sidebar
*/
function initSidebar() {
  var hamburger = document.getElementById('hamburger');
  var sidebar   = document.getElementById('sidebar');
  var overlay   = document.getElementById('sidebar-overlay');
  if (!hamburger || !sidebar) return;

  // Pulihkan state tersimpan
  if (localStorage.getItem('sitta_sidebar_collapsed') === '1') {
    sidebar.classList.add('collapsed');
    var mc = document.querySelector('.main-content');
    if (mc) mc.style.marginLeft = '64px';
  }

  hamburger.addEventListener('click', function () {
    var isMobile = window.innerWidth < 768;
    if (isMobile) {
      // Mobile: buka/tutup drawer
      sidebar.classList.toggle('open');
      if (overlay) overlay.classList.toggle('show');
    } else {
      // Desktop: collapse/expand sidebar
      var isCollapsed = sidebar.classList.toggle('collapsed');
      var mc = document.querySelector('.main-content');
      if (mc) mc.style.marginLeft = isCollapsed ? '64px' : '';
      localStorage.setItem('sitta_sidebar_collapsed', isCollapsed ? '1' : '0');
    }
  });

  if (overlay) {
    overlay.addEventListener('click', function () {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    });
  }
}

/* ── Sidebar Dropdown Navigasi ── */
function initNavDropdown() {
  // Pasang klik pada setiap nav-item dalam nav-dropdown
  document.querySelectorAll('.nav-dropdown > .nav-item').forEach(function (item) {
    item.addEventListener('click', function () {
      item.closest('.nav-dropdown').classList.toggle('open');
    });
  });
}

/* ── Waktu Real-time, Tanggal & Greeting Dinamis ── */
function initRealtimeClock() {
  function update() {
    var greetingEl = document.getElementById('greeting-text');
    var clockEl    = document.getElementById('realtime-clock');
    if (!greetingEl && !clockEl) return;

    var now = new Date();
    var jam = now.getHours();
    var menit = now.getMinutes();
    var detik = now.getSeconds();

    // Format jam, menit, detik (tambah nol di depan jika < 10)
    var timeStr = (jam < 10 ? '0' + jam : jam) + ':' +
                  (menit < 10 ? '0' + menit : menit) + ':' +
                  (detik < 10 ? '0' + detik : detik);

    // Format Tanggal (e.g., "15 Agt 2023")
    var tanggalStr = formatTanggal(now);

    // Greeting berdasarkan jam
    var salam, emoji;
    if      (jam >= 5  && jam < 11) { salam = 'Selamat Pagi';  emoji = '🌅'; }
    else if (jam >= 11 && jam < 15) { salam = 'Selamat Siang'; emoji = '☀️'; }
    else if (jam >= 15 && jam < 19) { salam = 'Selamat Sore';  emoji = '🌤️'; }
    else                             { salam = 'Selamat Malam'; emoji = '🌙'; }

    // Ambil nama dari localStorage jika ada
    var user = JSON.parse(localStorage.getItem('sitta_user') || '{}');
    var nama = user.nama ? ', ' + user.nama.split(' ')[0] + '!' : '!';

    if (greetingEl) greetingEl.innerHTML = emoji + ' ' + salam + nama;
    
    // Support output tunggal lama
    if (clockEl) clockEl.innerHTML = tanggalStr + ' &nbsp;|&nbsp; ' + timeStr;
    
    // Support output terpisah untuk desain banner baru
    var dateEl = document.getElementById('realtime-date');
    var timeEl = document.getElementById('realtime-time');
    if (dateEl) dateEl.innerHTML = tanggalStr;
    if (timeEl) timeEl.innerHTML = timeStr;
  }

  update(); // Panggil sekali langsung
  setInterval(update, 1000); // Update setiap detik
}

/* ── Tandai Nav Item Aktif Berdasarkan URL ── */
function setActiveNav() {
  var path = window.location.pathname;
  document.querySelectorAll('.nav-item[href]').forEach(function (link) {
    if (path.indexOf(link.getAttribute('href')) !== -1) {
      link.classList.add('active');
      var dropdown = link.closest('.nav-dropdown');
      if (dropdown) dropdown.classList.add('open');
    }
  });
}

/* ── Dark Mode Toggle ── */
function initTheme() {
  var toggleBtn = document.getElementById('theme-toggle');
  var icon = document.getElementById('theme-icon');
  
  // Jika preferensi tidak ada, cek apakah browser prefer dark mode? (Opsional)
  // Untuk kesederhanaan, default adalah light.
  var currentTheme = localStorage.getItem('sitta_theme') || 'light';
  
  if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (icon) icon.textContent = '☀️';
  } else {
    document.documentElement.removeAttribute('data-theme');
    if (icon) icon.textContent = '🌙';
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function() {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('sitta_theme', 'light');
        if (icon) icon.textContent = '🌙';
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('sitta_theme', 'dark');
        if (icon) icon.textContent = '☀️';
      }
    });
  }
}

/* ── Logout ── */
function logout() {
  localStorage.removeItem('sitta_user');
  window.location.href = 'index.html';
}

/* ── Guard: cek apakah user sudah login ── */
function authGuard() {
  var userData = localStorage.getItem('sitta_user');
  var path = window.location.pathname;
  var isLogin = path.indexOf('index.html') !== -1 || path.endsWith('/');

  if (!userData && !isLogin) {
    // Jika tidak ada data user dan bukan di halaman login, arahkan ke login
    window.location.href = 'index.html';
    return;
  }
  
  if (userData) {
    var u = JSON.parse(userData);

    // Pengecekan akses halaman berdasarkan role
    if (!isLogin) {
      var allowed = false;
      var role = u.role;
      
      if (role === 'Administrator' || role === 'Puslaba') {
        allowed = true; // Bisa akses semua
      } else if (role === 'UPBJJ-UT' && path.indexOf('tracking.html') !== -1) {
        allowed = true; // Hanya tracking
      } else if (role === 'Fakultas' && path.indexOf('stok.html') !== -1) {
        allowed = true; // Hanya stok
      }

      if (!allowed) {
        var target = 'dashboard.html';
        if (role === 'UPBJJ-UT') target = 'tracking.html';
        if (role === 'Fakultas') target = 'stok.html';
        window.location.href = target;
        return;
      }
    }

    // Isi info user di topbar dan sidebar
    var nameEl   = document.getElementById('topbar-username');
    var avatarEl = document.getElementById('topbar-avatar');
    if (nameEl)   nameEl.textContent   = u.nama   || 'Pengguna';
    if (avatarEl) avatarEl.textContent = u.avatar || u.nama ? u.nama.substring(0,2).toUpperCase() : '?';

    var sideAvatar = document.getElementById('sidebar-avatar');
    var sideName   = document.getElementById('sidebar-name');
    var sideRole   = document.getElementById('sidebar-role');
    if (sideAvatar) sideAvatar.textContent = u.avatar || '?';
    if (sideName)   sideName.textContent   = u.nama   || '';
    if (sideRole)   sideRole.textContent   = u.role   || '';

    // Sembunyikan menu yang tidak boleh diakses
    if (u.role === 'UPBJJ-UT') {
      var dashNav = document.querySelector('a.nav-item[href="dashboard.html"]');
      var stokNav = document.querySelector('a.nav-item[href="stok.html"]');
      if (dashNav) dashNav.style.display = 'none';
      if (stokNav) stokNav.style.display = 'none';
    } else if (u.role === 'Fakultas') {
      var dashNav = document.querySelector('a.nav-item[href="dashboard.html"]');
      var trackNav = document.querySelector('a.nav-item[href="tracking.html"]');
      if (dashNav) dashNav.style.display = 'none';
      if (trackNav) trackNav.style.display = 'none';
    }
  }
}

/* ── Inisialisasi komponen bersama saat DOM siap ── */
document.addEventListener('DOMContentLoaded', function () {
  authGuard();
  initTheme();
  initSidebar();
  initNavDropdown();
  initRealtimeClock();
  setActiveNav();

  // Tutup modal saat klik area gelap di luar modal-box
  document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) overlay.classList.remove('show');
    });
  });

  // Pasang event logout ke semua elemen bertanda data-action="logout"
  document.querySelectorAll('[data-action="logout"]').forEach(function (btn) {
    btn.addEventListener('click', logout);
  });
});

/* ============================================================
   HALAMAN LOGIN (index.html)
   ============================================================ */
function initLoginPage() {
  var form       = document.getElementById('login-form');
  var emailInput = document.getElementById('email');
  var passInput  = document.getElementById('password');
  var passToggle = document.getElementById('pass-toggle');

  if (!form) return; // Keluar jika bukan halaman login

  /* Toggle tampil/sembunyikan password menggunakan SVG icon */
  if (passToggle) {
    passToggle.addEventListener('click', function () {
      var isPass = passInput.type === 'password';
      passInput.type = isPass ? 'text' : 'password';
      // Tukar ikon eye dan eye-off
      var iconEye    = document.getElementById('icon-eye');
      var iconEyeOff = document.getElementById('icon-eye-off');
      if (iconEye)    iconEye.style.display    = isPass ? 'none'  : 'block';
      if (iconEyeOff) iconEyeOff.style.display = isPass ? 'block' : 'none';
    });
  }

  /* Event submit form login */
  form.addEventListener('submit', function (e) {
    e.preventDefault(); // Cegah reload halaman
    var email    = emailInput.value.trim();
    var password = passInput.value.trim();

    // Validasi: field tidak boleh kosong
    if (!email || !password) {
      if (!email)    showFieldError(emailInput, 'Email wajib diisi');
      if (!password) showFieldError(passInput,  'Password wajib diisi');
      return;
    }

    // Cari user yang cocok di dataPengguna (dari data.js)
    var user = null;
    for (var i = 0; i < dataPengguna.length; i++) {
      if (dataPengguna[i].email === email && dataPengguna[i].password === password) {
        user = dataPengguna[i];
        break;
      }
    }

    if (user) {
      localStorage.setItem('sitta_user', JSON.stringify(user));

      var targetPage = 'dashboard.html';
      var pageName = 'dashboard';
      if (user.role === 'UPBJJ-UT') {
        targetPage = 'tracking.html';
        pageName = 'tracking';
      } else if (user.role === 'Fakultas') {
        targetPage = 'stok.html';
        pageName = 'stok bahan ajar';
      } else if (user.role === 'Puslaba') {
        targetPage = 'dashboard.html';
        pageName = 'dashboard';
      }

      showToast('Login berhasil! Mengarahkan ke ' + pageName + '...', 'success');
      setTimeout(function () { window.location.href = targetPage; }, 1200);
    } else {
      // Tampilkan pesan error inline (bukan alert browser)
      showLoginError('Email atau kata sandi yang Anda masukkan salah. Silakan coba lagi.');
      passInput.value = '';
      passInput.focus();
    }
  });

  /* Tampilkan pesan error di bawah field input */
  function showFieldError(input, msg) {
    input.classList.add('error');
    var parent = input.closest('.input-icon-wrap') || input.parentElement;
    var errEl  = parent.querySelector('.field-error');
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.className = 'field-error';
      errEl.style.cssText = 'color:var(--danger);font-size:12px;margin-top:4px;display:block;';
      parent.appendChild(errEl);
    }
    errEl.textContent = msg;
  }

  /* Fungsi tampilkan error login inline di dalam kartu */
  function showLoginError(msg) {
    // Hapus error lama jika ada
    var existing = document.getElementById('login-error-box');
    if (existing) existing.remove();

    var box = document.createElement('div');
    box.id = 'login-error-box';
    box.setAttribute('role', 'alert');
    box.innerHTML =
      '<div style="display:flex;align-items:flex-start;gap:10px;">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:1px;"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>' +
        '<span>' + msg + '</span>' +
      '</div>';

    // Sisipkan di atas tombol submit
    var btnLogin = document.getElementById('btn-login');
    if (btnLogin) btnLogin.parentElement.insertBefore(box, btnLogin);

    // Animasi shake pada kartu
    var card = document.querySelector('.login-card');
    if (card) {
      card.classList.add('shake');
      setTimeout(function() { card.classList.remove('shake'); }, 500);
    }

    // Merah border pada field email dan password
    emailInput.classList.add('error');
    passInput.classList.add('error');

    // Hilangkan otomatis setelah 5 detik
    setTimeout(function() {
      if (box.parentNode) {
        box.style.opacity = '0';
        box.style.transform = 'translateY(-6px)';
        box.style.transition = '.3s ease';
        setTimeout(function() { if (box.parentNode) box.remove(); }, 300);
      }
    }, 5000);
  }

  // Hapus error saat user mulai mengetik
  [emailInput, passInput].forEach(function (inp) {
    if (!inp) return;
    inp.addEventListener('input', function () {
      inp.classList.remove('error');
      var parent = inp.closest('.input-icon-wrap') || inp.parentElement;
      var err = parent.querySelector('.field-error');
      if (err) err.remove();
    });
  });

  // Tombol "Lupa Password" → buka modal
  var btnLupa = document.getElementById('btn-lupa-password');
  if (btnLupa) {
    btnLupa.addEventListener('click', function (e) { e.preventDefault(); openModal('modal-lupa'); });
  }

  // Tombol "Daftar" → buka modal
  var btnDaftar = document.getElementById('btn-daftar');
  if (btnDaftar) {
    btnDaftar.addEventListener('click', function (e) { e.preventDefault(); openModal('modal-daftar'); });
  }

  // Form di modal Lupa Password
  var formLupa = document.getElementById('form-lupa');
  if (formLupa) {
    formLupa.addEventListener('submit', function (e) {
      e.preventDefault();
      closeModal('modal-lupa');
      showToast('Link reset password telah dikirim ke email Anda.', 'success');
    });
  }

  // Form di modal Daftar
  var formDaftar = document.getElementById('form-daftar');
  if (formDaftar) {
    formDaftar.addEventListener('submit', function (e) {
      e.preventDefault();
      closeModal('modal-daftar');
      showToast('Pendaftaran berhasil! Silakan tunggu verifikasi admin.', 'success');
    });
  }
}

/* ============================================================
   HALAMAN TRACKING (tracking.html)
   ============================================================ */
function initTrackingPage() {
  var btnCari    = document.getElementById('btn-cari');
  var inputDO    = document.getElementById('input-no-do');
  var resultEl   = document.getElementById('tracking-result');
  var emptyEl    = document.getElementById('tracking-empty');
  var notFoundEl = document.getElementById('tracking-not-found');

  if (!btnCari) return; // Keluar jika bukan halaman tracking

  /* Fungsi utama pencarian DO */
  function cariDO() {
    var noDO = inputDO.value.trim();
    if (!noDO) { showToast('Masukkan Nomor Delivery Order terlebih dahulu.', 'warning'); inputDO.focus(); return; }

    // Cari di dataTracking (dari data.js) — case insensitive
    var data = dataTracking[noDO];

    // Reset tampilan semua panel
    resultEl.style.display   = 'none';
    emptyEl.style.display    = 'none';
    notFoundEl.style.display = 'none';

    if (!data) {
      // Nomor DO tidak ditemukan
      notFoundEl.style.display = 'block';
      return;
    }

    // Render hasil tracking ke DOM
    renderTrackingResult(data);
    resultEl.style.display = 'block';
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  btnCari.addEventListener('click', cariDO);
  inputDO.addEventListener('keydown', function (e) { if (e.key === 'Enter') cariDO(); });

  /* Hitung persentase progress dari status (karena data tidak punya persenStatus) */
  function hitungPersen(status) {
    var map = { 'Diproses': 15, 'Dalam Perjalanan': 65, 'Dikirim': 100, 'Terkirim': 100 };
    return map[status] || 30;
  }

  /* Tentukan apakah item perjalanan sudah selesai:
     Jika status "Dikirim/Terkirim" → semua selesai.
     Jika status lain → item yang punya waktu dianggap selesai,
     item berikutnya setelah yang terakhir bertanggal = aktif. */
  function getStatusItem(perjalanan, index, statusDO) {
    if (statusDO === 'Dikirim' || statusDO === 'Terkirim') return 'done';
    // Cari index terakhir yang punya waktu (bukan kosong)
    var lastDone = -1;
    for (var i = 0; i < perjalanan.length; i++) {
      if (perjalanan[i].waktu && perjalanan[i].waktu.trim() !== '') lastDone = i;
    }
    if (index <= lastDone) return 'done';
    if (index === lastDone + 1) return 'active';
    return '';
  }

  /* Render detail tracking ke dalam DOM */
  function renderTrackingResult(d) {
    // Isi field-field header
    document.getElementById('res-no-do').textContent     = d.nomorDO;
    document.getElementById('res-nama').textContent      = d.nama;
    document.getElementById('res-ekspedisi').textContent = d.ekspedisi;
    document.getElementById('res-kirim').textContent     = formatTanggal(d.tanggalKirim);
    document.getElementById('res-paket').textContent     = d.paket;
    document.getElementById('res-total').textContent     = d.total;

    // Badge status dengan warna
    var badgeEl  = document.getElementById('res-status-badge');
    var statusMap = { 'Dikirim': 'badge-success', 'Terkirim': 'badge-success', 'Dalam Perjalanan': 'badge-info', 'Diproses': 'badge-warning' };
    badgeEl.textContent = d.status;
    badgeEl.className   = 'badge ' + (statusMap[d.status] || 'badge-primary');

    // Progress bar: hitung persen dari status
    var persen = hitungPersen(d.status);
    document.getElementById('res-persen').textContent = persen + '%';
    var bar = document.getElementById('res-progress-bar');
    bar.style.width = persen + '%';
    bar.className   = 'progress-fill' + (persen === 100 ? ' complete' : '');

    // Timeline perjalanan
    var tlContainer = document.getElementById('res-timeline');
    tlContainer.innerHTML = '';
    d.perjalanan.forEach(function (item, idx) {
      var dotStatus = getStatusItem(d.perjalanan, idx, d.status);
      var isMuted   = dotStatus === '' ? 'muted' : '';
      var li = document.createElement('li');
      li.className = 'timeline-item';
      li.innerHTML =
        '<span class="timeline-dot ' + dotStatus + '"></span>' +
        '<div class="tl-time">' + (item.waktu || 'Menunggu...') + '</div>' +
        '<div class="tl-text ' + isMuted + '">' + item.keterangan + '</div>';
      tlContainer.appendChild(li);
    });
  }
}

/* ============================================================
   HALAMAN STOK (stok.html)
   ============================================================ */
function initStokPage() {
  var tbody      = document.getElementById('stok-tbody');
  var searchInput= document.getElementById('stok-search');
  var filterEl   = document.getElementById('stok-filter');
  var formTambah = document.getElementById('form-tambah-stok');

  if (!tbody) return; // Keluar jika bukan halaman stok

  // Salin dataBahanAjar ke array lokal
  window.stokData = dataBahanAjar.map(function (item, i) {
    return {
      id:          item.id   || (i + 1),
      kodeLokasi:  item.kodeLokasi,
      kodeBarang:  item.kodeBarang,
      namaBarang:  item.namaBarang,
      jenisBarang: item.jenisBarang,
      edisi:       item.edisi,
      stok:        item.stok,
      cover:       item.cover || '',
      status: item.status || (item.stok === 0 ? 'Habis' : item.stok < 100 ? 'Menipis' : 'Tersedia')
    };
  });
  var nextId = window.stokData.length > 0 ? Math.max.apply(Math, window.stokData.map(function(o) { return o.id; })) + 1 : 1;

  /* Render tabel berdasarkan data yang sudah difilter */
  function renderTabel(data) {
    tbody.innerHTML = '';
    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-muted);">Tidak ada data ditemukan.</td></tr>';
      return;
    }
    var chipCls = { Tersedia: 'chip-tersedia', Menipis: 'chip-menipis', Habis: 'chip-habis' };
    data.forEach(function (item) {
      // Hitung lebar bar berdasarkan stok maks 600
      var persen   = Math.min((item.stok / 600) * 100, 100);
      var barClass = item.stok === 0 ? 'danger' : item.stok < 100 ? 'warn' : '';
      var tr = document.createElement('tr');
      tr.dataset.id = item.id;
      // Tambahkan onclick untuk pop-up detail BMP
      tr.style.cursor = 'pointer';
      tr.onclick = function() {
        if (window.showDetailBahanAjar) window.showDetailBahanAjar(item.kodeBarang);
      };

      // Kolom cover: tampilkan foto jika ada, fallback ke emoji
      var imgHtml = item.cover
        ? '<img src="' + item.cover + '" alt="Cover" class="book-cover" onerror="this.outerHTML=\'<div class=book-cover-placeholder>📚</div>\'">'
        : '<div class="book-cover-placeholder">📚</div>';
      tr.innerHTML =
        '<td>' + imgHtml + '</td>' +
        '<td><span class="badge badge-primary">' + item.kodeBarang + '</span></td>' +
        '<td><strong>' + item.namaBarang + '</strong><br><small style="color:var(--text-muted)">' + item.jenisBarang + ' · Ed. ' + item.edisi + '</small></td>' +
        '<td>' + item.kodeLokasi + '</td>' +
        '<td>' +
          '<div style="display:flex;align-items:center;gap:8px;">' +
            '<strong>' + item.stok + '</strong>' +
            '<div class="stok-bar-wrap"><div class="stok-bar ' + barClass + '" style="width:' + persen + '%"></div></div>' +
          '</div>' +
        '</td>' +
        '<td><span class="status-chip ' + (chipCls[item.status] || '') + '">' + item.status + '</span></td>' +
        '<td><button class="btn btn-sm btn-danger" onclick="event.stopPropagation(); hapusBaris(' + item.id + ')">🗑️ Hapus</button></td>';
      tbody.appendChild(tr);
    });
  }

  /* Filter + Search */
  function applyFilter() {
    var keyword = searchInput ? searchInput.value.toLowerCase() : '';
    var status  = filterEl   ? filterEl.value : '';
    var hasil   = window.stokData.filter(function (item) {
      var cocokKeyword = item.namaBarang.toLowerCase().indexOf(keyword) !== -1 ||
                         item.kodeBarang.toLowerCase().indexOf(keyword) !== -1;
      var cocokStatus  = status === '' || item.status === status;
      return cocokKeyword && cocokStatus;
    });
    // Update counter
    var countEl = document.getElementById('stok-count');
    if (countEl) countEl.textContent = hasil.length;
    renderTabel(hasil);
    if (typeof renderGrid === 'function') renderGrid(hasil);
    if (typeof updateSummary === 'function') updateSummary(window.stokData); // Ringkasan stok menggunakan data asli
  }

  if (searchInput) searchInput.addEventListener('input',  applyFilter);
  if (filterEl)    filterEl.addEventListener('change', applyFilter);

  /* Hapus baris dari stokData dengan konfirmasi modal yang lebih bagus */
  window.hapusBaris = function (id) {
    var item = window.stokData.find(function(d) { return d.id === id; });
    if (!item) return;

    if (!document.getElementById('modal-confirm-delete')) {
      var modalHtml = '<div class="modal-overlay" id="modal-confirm-delete" role="dialog" aria-modal="true">' +
        '<div class="modal-box" style="position:relative;max-width:400px;text-align:center;">' +
          '<h3 style="color:var(--danger);font-size:24px;margin-bottom:12px;">⚠️ Hapus Data</h3>' +
          '<p style="color:var(--text-muted);font-size:14px;margin-bottom:24px;">Apakah Anda yakin ingin menghapus <strong><span id="del-item-name"></span></strong>? Data yang dihapus tidak dapat dikembalikan.</p>' +
          '<div class="modal-actions" style="justify-content:center;gap:12px;">' +
            '<button class="btn btn-outline" onclick="closeModal(\'modal-confirm-delete\')">Batal</button>' +
            '<button class="btn btn-danger" id="btn-confirm-delete">Ya, Hapus</button>' +
          '</div>' +
        '</div>' +
      '</div>';
      document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    document.getElementById('del-item-name').textContent = item.namaBarang;
    document.getElementById('btn-confirm-delete').onclick = function() {
      for (var i = 0; i < window.stokData.length; i++) {
        if (window.stokData[i].id === id) { window.stokData.splice(i, 1); break; }
      }
      applyFilter();
      closeModal('modal-confirm-delete');
      showToast('Data berhasil dihapus.', 'success');
    };
    
    openModal('modal-confirm-delete');
  };

  /* Form Tambah Stok */
  if (formTambah) {
    formTambah.addEventListener('submit', function (e) {
      e.preventDefault();
      var kode  = document.getElementById('inp-kode').value.trim();
      var nama  = document.getElementById('inp-nama').value.trim();
      var jenis = document.getElementById('inp-jenis').value;
      var edisi = document.getElementById('inp-edisi').value.trim();
      var lokasi= document.getElementById('inp-lokasi').value.trim();
      var stok  = parseInt(document.getElementById('inp-stok').value, 10);

      if (!kode || !nama || !lokasi || isNaN(stok)) {
        showToast('Lengkapi semua field yang wajib diisi!', 'error');
        return;
      }

      // Tentukan status otomatis
      var status = stok === 0 ? 'Habis' : stok < 100 ? 'Menipis' : 'Tersedia';

      // Tambahkan item baru ke array lokal
      var newStok = { id: nextId++, kodeLokasi: lokasi, kodeBarang: kode, namaBarang: nama, jenisBarang: jenis, edisi: edisi || '1', stok: stok, cover: '', status: status };
      window.stokData.push(newStok);
      applyFilter();
      formTambah.reset();
      closeModal('modal-tambah-stok');
      showToast('Bahan ajar "' + nama + '" berhasil ditambahkan!', 'success');
    });
  }

  // Render awal
  applyFilter();
}

/* ── Panggil semua inisialisasi saat DOM siap ── */
document.addEventListener('DOMContentLoaded', function () {
  initLoginPage();
  initTrackingPage();
  initStokPage();
});

/* ── Tampilkan modal laporan berdasarkan jenis (Global) ── */
window.showLaporanModal = function(jenis) {
  // Pastikan elemen modal laporan ada di DOM
  if (!document.getElementById('modal-laporan')) {
    var modalHtml = '<div class="modal-overlay" id="modal-laporan" role="dialog" aria-modal="true">' +
      '<div class="modal-box" style="position:relative;max-width:680px;width:95%;">' +
        '<button class="modal-close" onclick="closeModal(\'modal-laporan\')">✕</button>' +
        '<h3 id="laporan-title">Laporan</h3>' +
        '<div id="laporan-content" style="margin-top:16px;max-height:60vh;overflow-y:auto;"></div>' +
        '<div class="modal-actions">' +
          '<button class="btn btn-outline" onclick="closeModal(\'modal-laporan\')">Tutup</button>' +
        '</div>' +
      '</div>' +
    '</div>';
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  var titles = { monitoring: '📈 Monitoring Progress Delivery Order Bahan Ajar', rekap: '📋 Rekap Bahan Ajar', histori: '🕘 Histori Transaksi Bahan Ajar' };
  document.getElementById('laporan-title').textContent = titles[jenis] || 'Laporan';

  var html = '';
  if (jenis === 'monitoring') {
    html = '<table><thead><tr><th>Nomor Delivery Order</th><th>UPBJJ</th><th>Progress</th><th>Status</th></tr></thead><tbody>';
    var pMap = { 'Terkirim': 100, 'Dikirim': 100, 'Dalam Perjalanan': 65, 'Diproses': 20 };
    dataRekapDO.forEach(function(d) {
      var p = pMap[d.status] || 0;
      html += '<tr><td>' + d.noDO + '</td><td>' + d.upbjj + '</td>' +
        '<td><div class="progress-track" style="height:8px;"><div class="progress-fill' + (p===100?' complete':'') + '" style="width:' + p + '%"></div></div><small>' + p + '%</small></td>' +
        '<td><span class="badge ' + (p===100?'badge-success':p<50?'badge-warning':'badge-info') + '">' + d.status + '</span></td></tr>';
    });
    html += '</tbody></table>';
  } else if (jenis === 'rekap') {
    html = '<table><thead><tr><th>Kode Barang</th><th>Nama Bahan Ajar</th><th>Jenis</th><th>Edisi</th><th>Stok</th></tr></thead><tbody>';
    dataBahanAjar.forEach(function(d) {
      html += '<tr><td><code>' + d.kodeBarang + '</code></td><td>' + d.namaBarang + '</td><td>' + d.jenisBarang + '</td><td>' + d.edisi + '</td><td>' + d.stok + '</td></tr>';
    });
    html += '</tbody></table>';
  } else if (jenis === 'histori') {
    html = '<table><thead><tr><th>Nomor Delivery Order</th><th>UPBJJ</th><th>Semester</th><th>Judul</th><th>Total</th></tr></thead><tbody>';
    dataRekapDO.forEach(function(d) {
      html += '<tr><td>' + d.noDO + '</td><td>' + d.upbjj + '</td><td>' + d.semester + '</td><td>' + d.jumlahJudul + '</td><td>' + d.total + '</td></tr>';
    });
    html += '</tbody></table>';
  }
  document.getElementById('laporan-content').innerHTML = '<div class="table-wrap">' + html + '</div>';
  openModal('modal-laporan');
  return false;
};

/* ── Tampilkan pop-up detail bahan ajar ── */
window.showDetailBahanAjar = function(kodeBarang) {
  var d = (window.stokData || dataBahanAjar).find(function(item) { return item.kodeBarang === kodeBarang; });
  if (!d) return;

  // Jika status masih belum ada (misal dari data statis yang belum diformat)
  if (!d.status) {
    d.status = d.stok === 0 ? 'Habis' : d.stok < 100 ? 'Menipis' : 'Tersedia';
  }

  if (!document.getElementById('modal-detail-bmp')) {
    var modalHtml = '<div class="modal-overlay" id="modal-detail-bmp" role="dialog" aria-modal="true">' +
      '<div class="modal-box" style="position:relative;max-width:500px;width:95%;">' +
        '<button class="modal-close" onclick="closeModal(\'modal-detail-bmp\')">✕</button>' +
        '<h3 id="det-title" style="margin-bottom:16px;">Detail Bahan Ajar</h3>' +
        '<div style="display:flex;gap:20px;flex-wrap:wrap;">' +
          '<div id="det-cover" style="flex-shrink:0;"></div>' +
          '<div style="flex:1;min-width:200px;font-size:14px;line-height:1.6;">' +
            '<div style="margin-bottom:8px;"><strong style="color:var(--text-muted);font-size:12px;display:block;">Kode Barang</strong><div id="det-kode" style="font-weight:600;"></div></div>' +
            '<div style="margin-bottom:8px;"><strong style="color:var(--text-muted);font-size:12px;display:block;">Nama</strong><div id="det-nama" style="font-weight:600;"></div></div>' +
            '<div style="margin-bottom:8px;"><strong style="color:var(--text-muted);font-size:12px;display:block;">Jenis / Edisi</strong><div id="det-jenis"></div></div>' +
            '<div style="margin-bottom:8px;"><strong style="color:var(--text-muted);font-size:12px;display:block;">Lokasi</strong><div id="det-lokasi"></div></div>' +
            '<div style="margin-bottom:8px;"><strong style="color:var(--text-muted);font-size:12px;display:block;">Stok & Status</strong><div id="det-stok"></div></div>' +
          '</div>' +
        '</div>' +
        '<div class="modal-actions" style="margin-top:24px;">' +
          '<button class="btn btn-primary" onclick="closeModal(\'modal-detail-bmp\')">Tutup</button>' +
        '</div>' +
      '</div>' +
    '</div>';
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  var imgHtml = d.cover
    ? '<img src="' + d.cover + '" alt="Cover" style="width:120px;height:160px;object-fit:cover;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.15);">'
    : '<div style="width:120px;height:160px;background:linear-gradient(135deg,#dbeafe,#bfdbfe);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:40px;border:1px solid var(--border);">📚</div>';

  document.getElementById('det-cover').innerHTML = imgHtml;
  document.getElementById('det-kode').innerHTML = '<code>' + d.kodeBarang + '</code>';
  document.getElementById('det-nama').textContent = d.namaBarang;
  document.getElementById('det-jenis').textContent = d.jenisBarang + ' · Edisi ' + d.edisi;
  document.getElementById('det-lokasi').textContent = d.kodeLokasi;
  
  var badgeCls = d.status === 'Tersedia' ? 'badge-success' : (d.status === 'Menipis' ? 'badge-warning' : 'badge-danger');
  document.getElementById('det-stok').innerHTML = '<span style="font-weight:800;font-size:16px;margin-right:8px;">' + d.stok + '</span> <span class="badge ' + badgeCls + '">' + d.status + '</span>';

  openModal('modal-detail-bmp');
};
