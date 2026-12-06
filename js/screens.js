// Logika bawaan layar Stitch (uji sandi, bagikan/tahan, cocokkan malware, LKPD, refleksi, tab materi)
(function(){
    const tabs = document.querySelectorAll('.mode-tab');
    const panels = document.querySelectorAll('.mode-panel');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => { G.tab(tab);
        tabs.forEach((t) => {
          t.setAttribute('aria-selected', 'false');
          t.setAttribute('tabindex', '-1');
          t.classList.remove('bg-light-primary', 'text-light-on-primary');
          t.classList.add('text-light-on-surface-variant');
        });
        tab.setAttribute('aria-selected', 'true');
        tab.setAttribute('tabindex', '0');
        tab.classList.add('bg-light-primary', 'text-light-on-primary');
        tab.classList.remove('text-light-on-surface-variant');

        const targetId = tab.getAttribute('aria-controls');
        panels.forEach((p) => {
          if (p.id === targetId) {
            p.removeAttribute('hidden');
          } else {
            p.setAttribute('hidden', '');
          }
        });
      });
    });

    const tryButtons = document.querySelectorAll('.try-wifi');
    const tryFeedback = document.getElementById('try-feedback');
    tryButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const isSafe = btn.getAttribute('data-safe') === 'true';
        tryFeedback.classList.remove('hidden', 'bg-success-container', 'text-on-success-container', 'bg-light-error-container', 'text-light-on-error-container');
        if (isSafe) { G.once('coba'+G.s.m,10);
          tryFeedback.classList.add('bg-success-container', 'text-on-success-container');
          tryFeedback.textContent = CB().ok;
        } else {
          tryFeedback.classList.add('bg-light-error-container', 'text-light-on-error-container');
          tryFeedback.textContent = CB().bad;
        }
      });
    });
  })();
(function(){
    const pwInput = document.getElementById('pw-input');
    const toggleVis = document.getElementById('toggle-vis');
    const strengthBadge = document.getElementById('strength-badge');
    const bars = [
      document.getElementById('bar-1'),
      document.getElementById('bar-2'),
      document.getElementById('bar-3'),
      document.getElementById('bar-4')
    ];

    const setReq = (el, ok) => {
      const icon = el.querySelector('.material-symbols-outlined');
      if (ok) {
        el.className = 'flex items-center gap-2.5 text-body-md text-on-success-container';
        icon.className = 'material-symbols-outlined text-success';
        icon.textContent = 'check_circle';
      } else {
        el.className = 'flex items-center gap-2.5 text-body-md text-light-on-surface-variant';
        icon.className = 'material-symbols-outlined text-light-outline';
        icon.textContent = 'radio_button_unchecked';
      }
    };

    const evaluate = () => {
      const val = pwInput.value;
      const lenOk = val.length >= 8;
      const caseOk = /[a-z]/.test(val) && /[A-Z]/.test(val);
      const numOk = /[0-9]/.test(val);
      const symOk = /[^A-Za-z0-9]/.test(val);

      setReq(document.getElementById('req-len'), lenOk);
      setReq(document.getElementById('req-case'), caseOk);
      setReq(document.getElementById('req-num'), numOk);
      setReq(document.getElementById('req-sym'), symOk);

      const score = [lenOk, caseOk, numOk, symOk].filter(Boolean).length; if(score===4)G.once('sandi',15);
      bars.forEach((b, i) => {
        b.className = 'h-2.5 rounded-full ' + (i < score
          ? (score <= 1 ? 'bg-light-error' : score <= 3 ? 'bg-warning' : 'bg-success')
          : 'bg-light-surface-container-high');
      });

      if (score <= 1) {
        strengthBadge.className = 'px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm';
        strengthBadge.textContent = 'Lemah';
      } else if (score <= 3) {
        strengthBadge.className = 'px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm';
        strengthBadge.textContent = 'Sedang';
      } else {
        strengthBadge.className = 'px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm';
        strengthBadge.textContent = 'Sangat Kuat';
      }
    };

    pwInput.addEventListener('input', evaluate);
    toggleVis.addEventListener('click', () => {
      const isText = pwInput.type === 'text';
      pwInput.type = isText ? 'password' : 'text';
      toggleVis.querySelector('.material-symbols-outlined').textContent = isText ? 'visibility_off' : 'visibility';
    });
  })();
(function(){
    const cards = document.querySelectorAll('.link-card');
    cards.forEach((card) => {
      const answer = card.getAttribute('data-answer');
      const explain = card.getAttribute('data-explain');
      if (!explain) return;
      const btns = card.querySelectorAll('.choice-btn');
      const box = card.querySelector('.feedback-box');
      const pill = card.querySelector('.status-pill');

      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = btn.getAttribute('data-choice');
          const ok = picked === answer;
          btns.forEach((b) => {
            b.className = 'choice-btn py-2 px-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm';
          });
          btn.className = ok
            ? 'choice-btn py-2 px-2 rounded-lg border-2 border-success bg-success-container text-on-success-container font-label text-label-sm'
            : 'choice-btn py-2 px-2 rounded-lg border-2 border-light-error bg-light-error-container text-light-on-error-container font-label text-label-sm';

          pill.textContent = picked;
          box.classList.remove('hidden');
          if (ok) {
            box.className = 'feedback-box rounded-lg bg-success-container text-on-success-container border border-success p-3 flex items-start gap-2';
            box.innerHTML = '<span class="material-symbols-outlined text-success text-title-md shrink-0" aria-hidden="true">check_circle</span><p class="text-body-md text-on-success-container"><strong>BENAR!</strong> ' + explain + '</p>';
          } else {
            box.className = 'feedback-box rounded-lg bg-light-error-container text-light-on-error-container border border-light-error p-3 flex items-start gap-2';
            box.innerHTML = '<span class="material-symbols-outlined text-light-error text-title-md shrink-0" aria-hidden="true">cancel</span><p class="text-body-md text-light-on-error-container"><strong>KURANG TEPAT (Seharusnya ' + answer + ').</strong> ' + explain + '</p>';
          }
        });
      });
    });
  })();
(function(){
    const items = [
      { id: 1, title: 'Karya poster lomba sekolah', answer: 'Publik', why: 'Karya kreatif tanpa data sensitif aman dibagikan sebagai portofolio positif.' },
      { id: 2, title: 'Nomor WhatsApp & alamat rumah', answer: 'Privat', why: 'Data kontak dan lokasi rumah tidak boleh disebar ke publik karena rawan penipuan dan penguntitan.' },
      { id: 3, title: 'Jadwal piket kelas di grup kelas', answer: 'Terbatas', why: 'Cukup dibagikan di grup kelas yang anggotanya memang teman sekelas.' },
      { id: 4, title: 'Kode OTP login media sosial', answer: 'Privat', why: 'OTP adalah kunci rahasia sekali pakai; siapa pun yang memilikinya bisa mengambil alih akunmu.' },
      { id: 5, title: 'Foto piala juara cerdas cermat', answer: 'Publik', why: 'Prestasi akademik aman dibagikan selama tidak menampilkan nomor identitas atau lokasi rumah.' },
      { id: 6, title: 'Foto kartu pelajar lengkap dengan NISN', answer: 'Privat', why: 'NISN dan data kartu pelajar termasuk data identitas resmi yang rawan disalahgunakan.' },
      { id: 7, title: 'Tugas kelompok untuk diskusi tim', answer: 'Terbatas', why: 'File tugas sebaiknya dibagikan terbatas kepada anggota kelompok dan guru pembimbing.' },
      { id: 8, title: 'Kata sandi Wi-Fi rumah', answer: 'Privat', why: 'Sandi jaringan rumah bersifat pribadi agar orang asing tidak menyusup ke jaringanmu.' },
      { id: 9, title: 'Rekomendasi buku bacaan favorit', answer: 'Publik', why: 'Opini positif tentang buku tidak membahayakan privasi dirimu.' },
      { id: 10, title: 'Lokasi real-time saat sedang sendirian', answer: 'Privat', why: 'Membagikan lokasi langsung ke umum membahayakan keselamatan fisikmu.' },
      { id: 11, title: 'Foto kegiatan ekstra kurikuler di grup ekskul', answer: 'Terbatas', why: 'Foto bersama teman lebih aman dibagikan terbatas di lingkup anggota ekskul.' },
      { id: 12, title: 'Tanggal lahir lengkap & nama ibu kandung', answer: 'Privat', why: 'Kombinasi tanggal lahir dan nama ibu kandung sering dipakai untuk verifikasi keamanan akun.' }
    ];

    const listEl = document.getElementById('info-cards-list');
    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-4 shadow-sm flex flex-col gap-3';

      const header = document.createElement('div');
      header.className = 'flex items-start justify-between gap-2';
      header.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="w-7 h-7 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm flex items-center justify-center shrink-0 tabular-nums">${item.id}</span>
          <h3 class="font-headline text-title-md text-light-on-surface" data-design-text-token="title-md">${item.title}</h3>
        </div>
      `;

      const btnsWrap = document.createElement('div');
      btnsWrap.className = 'grid grid-cols-3 gap-2';

      const fb = document.createElement('div');
      fb.className = item.preset
        ? 'rounded-lg bg-success-container text-on-success-container border border-success p-3 flex items-start gap-2'
        : 'hidden rounded-lg p-3 flex items-start gap-2';

      if (item.preset) {
        fb.innerHTML = `<span class="material-symbols-outlined text-success text-title-md shrink-0" aria-hidden="true">check_circle</span><p class="text-body-md text-on-success-container"><strong>BENAR (${item.answer})!</strong> ${item.why}</p>`;
      }

      ['Publik', 'Terbatas', 'Privat'].forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = opt;
        const isPresetSelected = item.preset && opt === item.answer;
        b.className = isPresetSelected
          ? 'py-2 px-2 rounded-lg border-2 border-success bg-success-container text-on-success-container font-label text-label-sm'
          : 'py-2 px-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:border-light-primary';

        b.addEventListener('click', () => {
          Array.from(btnsWrap.children).forEach((child) => {
            child.className = 'py-2 px-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm';
          });
          const ok = opt === item.answer; G.card('b',item.id,ok);
          b.className = ok
            ? 'py-2 px-2 rounded-lg border-2 border-success bg-success-container text-on-success-container font-label text-label-sm'
            : 'py-2 px-2 rounded-lg border-2 border-light-error bg-light-error-container text-light-on-error-container font-label text-label-sm';

          fb.classList.remove('hidden');
          if (ok) {
            fb.className = 'rounded-lg bg-success-container text-on-success-container border border-success p-3 flex items-start gap-2';
            fb.innerHTML = `<span class="material-symbols-outlined text-success text-title-md shrink-0" aria-hidden="true">check_circle</span><p class="text-body-md text-on-success-container"><strong>BENAR (${item.answer})!</strong> ${item.why}</p>`;
          } else {
            fb.className = 'rounded-lg bg-light-error-container text-light-on-error-container border border-light-error p-3 flex items-start gap-2';
            fb.innerHTML = `<span class="material-symbols-outlined text-light-error text-title-md shrink-0" aria-hidden="true">cancel</span><p class="text-body-md text-light-on-error-container"><strong>KURANG TEPAT (Seharusnya ${item.answer}).</strong> ${item.why}</p>`;
          }
        });
        btnsWrap.appendChild(b);
      });

      card.appendChild(header);
      card.appendChild(btnsWrap);
      card.appendChild(fb);
      listEl.appendChild(card);
    });
  })();
(function(){
    const tabA = document.getElementById('tab-a');
    const tabB = document.getElementById('tab-b');
    const panelA = document.getElementById('panel-a');
    const panelB = document.getElementById('panel-b');
    const btnCetak = document.getElementById('btn-cetak');
    const notice = document.getElementById('print-notice');

    tabA.addEventListener('click', () => {
      tabA.className = 'lkpd-tab py-2.5 px-3 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md flex items-center justify-center gap-1.5';
      tabB.className = 'lkpd-tab py-2.5 px-3 rounded-lg text-light-on-surface-variant font-label text-label-md flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low';
      panelA.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    tabB.addEventListener('click', () => {
      tabB.className = 'lkpd-tab py-2.5 px-3 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md flex items-center justify-center gap-1.5';
      tabA.className = 'lkpd-tab py-2.5 px-3 rounded-lg text-light-on-surface-variant font-label text-label-md flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low';
      panelB.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    btnCetak.addEventListener('click', () => {
      notice.classList.remove('hidden');
    });
  })();
(function(){
    document.querySelectorAll('.mood-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mood-btn').forEach((b) => {
          b.className = 'mood-btn p-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low text-light-on-surface flex flex-col items-center gap-1 font-label text-label-sm';
        });
        btn.className = 'mood-btn p-2.5 rounded-xl border-2 border-success bg-success-container text-on-success-container flex flex-col items-center gap-1 font-label text-label-sm';
      });
    });

    document.getElementById('save-refleksi').addEventListener('click', () => {
      document.getElementById('refleksi-saved').classList.remove('hidden');
    });
  })();
(function(){
    document.querySelectorAll('.rank-tab').forEach((tab) => {
      tab.addEventListener('click', () => { G.tab(tab);
        document.querySelectorAll('.rank-tab').forEach((t) => {
          t.className = 'rank-tab py-2 px-2 rounded-lg text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-container-low';
          t.setAttribute('aria-selected', 'false');
        });
        tab.className = 'rank-tab py-2 px-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-sm';
        tab.setAttribute('aria-selected', 'true');
      });
    });
  })();
(function(){
    const choices = [
      'Menempel pada file lalu menyebar saat file dibuka',
      'Menggandakan diri sendiri lewat jaringan tanpa file inang',
      'Menyamar sebagai aplikasi aman atau game gratis',
      'Mengunci data korban dan meminta uang tebusan',
      'Memata-matai aktivitas dan ketikan sandi diam-diam',
      'Memunculkan iklan pop-up berlebihan di layar'
    ];

    const malwares = [
      { name: 'Virus', icon: 'bug_report', answer: choices[0], selected: '' },
      { name: 'Worm', icon: 'lan', answer: choices[1], selected: '' },
      { name: 'Trojan', icon: 'theater_comedy', answer: choices[2], selected: '' },
      { name: 'Ransomware', icon: 'lock_clock', answer: choices[3], selected: '' },
      { name: 'Spyware', icon: 'visibility', answer: choices[4], selected: '' },
      { name: 'Adware', icon: 'ads_click', answer: choices[5], selected: '' }
    ];

    const listEl = document.getElementById('malware-list');
    malwares.forEach((m, idx) => {
      const card = document.createElement('article');
      card.className = 'bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-4 shadow-sm flex flex-col gap-2.5';

      const optsHtml = choices.map((c) => `<option value="${c}" ${m.selected === c ? 'selected' : ''}>${c}</option>`).join('');

      card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">${m.icon}</span>
            </span>
            <h2 class="font-headline text-title-md text-light-on-surface">${m.name}</h2>
          </div>
          <span id="mw-badge-${idx}" class="hidden px-2.5 py-0.5 rounded-full font-label text-label-sm"></span>
        </div>
        <select id="mw-select-${idx}" aria-label="Cara kerja ${m.name}" class="w-full rounded-md border-2 border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
          <option value="">Pilih cara kerja...</option>
          ${optsHtml}
        </select>
      `;
      listEl.appendChild(card);
    });

    document.getElementById('btn-check-malware').addEventListener('click', () => {
      let score = 0;
      malwares.forEach((m, idx) => {
        const val = document.getElementById('mw-select-' + idx).value;
        const badge = document.getElementById('mw-badge-' + idx);
        badge.classList.remove('hidden');
        if (val === m.answer) {
          score++;
          badge.className = 'px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm';
          badge.textContent = 'BENAR';
        } else {
          badge.className = 'px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm';
          badge.textContent = 'SALAH';
        }
      });

      const res = document.getElementById('malware-result');
      res.classList.remove('hidden'); G.done('mw',score);
      if (score === malwares.length) {
        res.className = 'rounded-xl border-2 border-success bg-success-container text-on-success-container p-4 flex items-center justify-between gap-3';
        res.innerHTML = '<div class="flex items-center gap-2"><span class="material-symbols-outlined text-success text-title-lg" aria-hidden="true">check_circle</span><span class="font-headline text-title-md">Semua Benar! (6/6)</span></div><span class="px-3 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">+20 XP</span>';
      } else {
        res.className = 'rounded-xl border-2 border-warning bg-warning-container text-on-warning-container p-4 flex items-center justify-between gap-3';
        res.innerHTML = `<div class="flex items-center gap-2"><span class="material-symbols-outlined text-warning text-title-lg" aria-hidden="true">info</span><span class="font-headline text-title-md">Skor: ${score} / 6 tepat</span></div><span class="px-3 py-1 rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm">Coba lengkapi!</span>`;
      }
    });
  })();
