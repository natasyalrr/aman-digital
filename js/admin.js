// Akun (Supabase Auth) untuk siswa & guru/admin, dashboard guru, misi tambahan. Dimuat setelah extras.js
(()=>{
const SK='adses',KEYK=CFG.SUPABASE_KEY;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let ses=null,XM=[],PL=[],play=null,last='';
try{ses=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
const staff=()=>!!ses&&['guru','admin'].includes(ses.role);
const setSes=s=>{ses=s;s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK);{if(s)HD.Authorization='Bearer '+s.at;else if(/^sb_/.test(KEYK))delete HD.Authorization;else HD.Authorization='Bearer '+KEYK}};
if(DB)setSes(ses);
const H=()=>({...HD,'Content-Type':'application/json'});
const U=p=>CFG.SUPABASE_URL+'/rest/v1/'+p,A=p=>CFG.SUPABASE_URL+'/auth/v1/'+p;
const pack=(j,o)=>({at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1e3,uid:j.user.id,role:(o||{}).role});
const inp='w-full rounded-xl border-2 border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-light-on-surface focus:outline-none focus:border-light-primary';
const btn='w-full px-6 py-3.5 rounded-xl bg-accent text-on-accent font-bold';
const sec='w-full px-5 py-3 rounded-xl border-2 border-light-outline-variant text-light-on-surface font-semibold';
const card='bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-5 flex flex-col gap-3';
const tabCls=on=>'px-4 py-2 rounded-full font-semibold text-sm '+(on?'bg-light-primary text-light-on-primary':'border-2 border-light-outline-variant text-light-on-surface');

/* ---- Supabase ---- */
async function auth(p,b){const r=await fetch(A(p),{method:'POST',headers:{apikey:KEYK,'Content-Type':'application/json'},body:JSON.stringify(b)});const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(p=='signup'?(j.msg||j.error_description||'Pendaftaran gagal'):r.status<500?'Email atau kata sandi salah':'Gagal terhubung ('+r.status+')');return j}
async function refresh(){if(!ses||ses.exp-Date.now()>3e5)return;try{setSes(pack(await auth('token?grant_type=refresh_token',{refresh_token:ses.rt}),ses))}catch(e){setSes(null)}}
const getRole=async()=>{const r=await fetch(U('profiles?id=eq.'+ses.uid+'&select=role'),{headers:H()});const[p]=r.ok?await r.json():[];return p?p.role:'siswa'};
async function load(){XM=[];if(!DB||!ses)return XM;try{const r=await fetch(U('missions?select=*&order=created_at.asc'),{headers:H()});if(r.ok)XM=await r.json()}catch(e){}return XM}
async function loadPL(){PL=[];try{const r=await fetch(U('players?select=id,name,kelas,sekolah,xp,progress&order=xp.desc&limit=500'),{headers:H()});if(r.ok)PL=await r.json()}catch(e){}}
async function restore(){try{const r=await fetch(U('players?id=eq.'+ses.uid+'&select=name,kelas,sekolah,xp,progress'),{headers:H()});const[p]=r.ok?await r.json():[];if(p){Object.assign(S,{name:p.name,kelas:p.kelas,sekolah:p.sekolah,xp:p.xp},p.progress||{});save()}}catch(e){}}
async function push(){if(!ses||staff()||!S.name)return;const{id,name,kelas,sekolah,xp,...pr}=S,j=JSON.stringify(pr);if(j==last)return;last=j;
 try{await fetch(U('players?id=eq.'+ses.uid),{method:'PATCH',headers:{...H(),Prefer:'return=minimal'},body:JSON.stringify({progress:pr}),keepalive:true})}catch(e){last=''}}
window.adLogout=()=>{if(!ses)return false;push().finally(()=>{setSes(null);try{localStorage.removeItem('ad2')}catch(e){}history.replaceState(null,'',location.pathname+location.search+'#splash');location.reload()});return true};
if(DB){S.id=ses&&S.id!==ses.uid?ses.uid:S.id;refresh();setInterval(()=>{refresh();push()},10000);addEventListener('pagehide',push)}

/* ---- layar ---- */
const wrap='scr hidden min-h-screen max-w-md md:max-w-2xl mx-auto bg-light-background pb-10';
const hd=(t,id,sub,back)=>`<header class="bg-light-primary text-light-on-primary px-5 pt-6 pb-8 rounded-b-3xl flex items-center gap-3"><button type="button" data-xb="${back}" class="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0" aria-label="Kembali"><span class="material-symbols-outlined" aria-hidden="true">arrow_back</span></button><div class="min-w-0"><h1 id="${id}" class="text-xl font-bold truncate">${t}</h1><p class="text-sm opacity-80 truncate">${sub}</p></div></header>`;
const qBlock=i=>`<div class="xq rounded-xl border border-light-outline-variant p-3 flex flex-col gap-2"><p class="text-sm font-bold">Soal ${i+1}</p><input class="${inp} xqq" maxlength="200" placeholder="Tulis pertanyaan">${[0,1,2,3].map(j=>`<label class="flex items-center gap-2"><input type="radio" name="k${i}" value="${j}" ${j?'':'checked'} aria-label="Jawaban benar ${'ABCD'[j]}"><input class="${inp} xqo" maxlength="100" placeholder="Pilihan ${'ABCD'[j]}"></label>`).join('')}<p class="text-xs text-light-on-surface-variant">Pilih bulatan di samping jawaban yang benar.</p></div>`;
document.body.insertAdjacentHTML('beforeend',`
<div id="s-admin-login" class="${wrap}">${hd('Masuk','al-t','Aman Digital','splash')}<main class="p-5 -mt-4"><div class="${card}">
 <p id="al-info" class="text-sm text-light-on-surface-variant"></p>
 <div id="al-f" class="flex flex-col gap-3"><label class="text-sm font-semibold">Email<input id="al-em" type="email" autocomplete="username" class="${inp} mt-1"></label>
 <label class="text-sm font-semibold">Kata sandi<input id="al-pw" type="password" minlength="8" autocomplete="current-password" class="${inp} mt-1"></label>
 <label class="text-sm font-semibold">Kode guru <span class="font-normal text-light-on-surface-variant">(untuk aktivasi akun guru)</span><input id="al-kd" type="password" autocomplete="off" maxlength="64" placeholder="Diberikan oleh admin sekolah" class="${inp} mt-1"></label></div>
 <p id="al-err" class="text-sm text-light-error min-h-5" role="alert"></p><button id="al-go" type="button" class="${btn}">Masuk</button>
 <button id="al-rg" type="button" class="mx-auto text-sm font-semibold text-light-primary underline"></button>
 <button id="al-sw" type="button" class="mx-auto text-sm font-semibold text-light-primary underline"></button></div></main></div>
<div id="s-admin" class="${wrap}">${hd('Dashboard Guru','ad-t','<span id="ad-mode"></span>','splash')}<main class="p-5 -mt-4 flex flex-col gap-4">
 <div class="flex gap-2 flex-wrap"><button type="button" data-tab="beranda">Beranda</button><button type="button" data-tab="peringkat">Peringkat</button><button type="button" data-tab="misi">Misi</button><button id="ad-exit" type="button" class="ml-auto px-4 py-2 rounded-full border-2 border-light-error text-light-error font-semibold text-sm">Keluar</button></div>
 <section id="ap-beranda" class="flex flex-col gap-3"></section>
 <section id="ap-peringkat" class="flex flex-col gap-3 hidden"><div class="flex gap-2"><select id="ap-k" class="${inp} !py-2" aria-label="Filter kelas"></select><button id="ap-csv" type="button" class="px-4 py-2 rounded-xl bg-accent text-on-accent font-bold text-sm shrink-0">Ekspor CSV</button></div><div id="ap-list" class="flex flex-col gap-2"></div></section>
 <section id="ap-misi" class="flex flex-col gap-4 hidden"><div id="ad-top"><button id="ad-new" type="button" class="${btn}">+ Tambah misi</button></div><div id="ad-list" class="flex flex-col gap-3"></div>
 <div id="ad-form" class="${card} hidden"><h2 class="font-bold text-lg">Misi baru</h2>
  <label class="text-sm font-semibold">Judul misi<input id="af-j" maxlength="60" class="${inp} mt-1" placeholder="Contoh: Bahaya Phishing"></label>
  <label class="text-sm font-semibold">Materi<textarea id="af-m" rows="6" maxlength="4000" class="${inp} mt-1" placeholder="Tulis ringkasan materi untuk dibaca siswa"></textarea></label>
  <div id="af-q" class="flex flex-col gap-3"></div><button id="af-add" type="button" class="${sec}">+ Tambah soal</button>
  <p id="af-err" class="text-sm text-light-error min-h-5" role="alert"></p>
  <div class="flex gap-3"><button id="af-save" type="button" class="${btn}">Simpan misi</button><button id="af-cancel" type="button" class="${sec}">Batal</button></div></div></section></main></div>
<div id="s-misi-x" class="${wrap}">${hd('','mx-t','Misi tambahan','peta-misi')}<main id="mx-b" class="p-5 -mt-4 flex flex-col gap-3"></main></div>`);

let GR=false; // false = masuk, true = daftar akun guru baru
function alogin(){$('#al-t').textContent=GR?'Daftar Guru / Admin':'Guru / Admin';$('#al-go').textContent=GR?'Daftar':'Masuk';$('#al-rg').textContent=GR?'Sudah punya akun? Masuk':'Belum punya akun? Daftar sebagai guru';$('#al-sw').textContent='Kembali ke halaman siswa';$('#al-err').textContent='';
 $('#al-pw').autocomplete=GR?'new-password':'current-password';
 $('#al-info').textContent=!DB?'Database belum tersambung. Dashboard guru membutuhkan Supabase.':GR?'Buat akun dengan email, kata sandi (min. 8 karakter), dan kode guru dari admin sekolah.':'Masuk dengan akun guru/admin. Isi kode guru hanya saat pertama kali mengaktifkan akun.';
 $('#al-f').classList.toggle('hidden',!DB);$('#al-go').classList.toggle('hidden',!DB);$('#al-rg').classList.toggle('hidden',!DB)}
async function doAuth(){const em=$('#al-em').value.trim(),pw=$('#al-pw').value,kd=$('#al-kd').value.trim(),b=$('#al-go'),er=m=>{$('#al-err').textContent=m;sfx.no()};
 if(!/^\S+@\S+\.\S+$/.test(em)||pw.length<8)return er('Isi email yang benar dan kata sandi (minimal 8 karakter).');
 if(GR&&!kd)return er('Isi kode guru dari admin sekolah.');b.disabled=true;
 try{const j=await auth(GR?'signup':'token?grant_type=password',{email:em,password:pw});
  if(!j.access_token){GR=false;alogin();$('#al-err').textContent='Akun dibuat. Cek email untuk konfirmasi, lalu masuk dan isi kode guru.';return}
  const s=pack(j);setSes(s);
  if(kd){const r=await fetch(U('rpc/claim_staff'),{method:'POST',headers:H(),body:JSON.stringify({kode:kd})});
   if(!r.ok){const e=await r.json().catch(()=>({}));setSes(null);return er(e.message&&!/function|schema|relation/i.test(e.message)?e.message:'Kode guru salah atau fitur belum disiapkan (jalankan supabase.sql terbaru).')}}
  s.role=await getRole();setSes(s);$('#al-pw').value=$('#al-kd').value='';
  if(staff())return go('admin');
  setSes(null);er('Akun ini belum berperan guru/admin. Isi kode guru, atau siswa masuk lewat halaman Masuk.')}
 catch(x){er(x.message)}finally{b.disabled=false}}

/* ---- dashboard guru ---- */
const stat=p=>{const pr=p.progress||{},st=pr.st||{};return{bin:Object.values(st).reduce((a,b)=>a+(+b||0),0),sel:Object.keys(st).length,ev:pr.ev}};
const row=(p,i)=>{const t=stat(p);return`<div class="${card} !flex-row items-center !p-3"><span class="w-8 text-center font-bold">#${i+1}</span><div class="flex-1 min-w-0"><p class="font-bold truncate">${esc(p.name)}</p><p class="text-xs text-light-on-surface-variant truncate">${esc(p.kelas)} • ${esc(p.sekolah)}</p></div><div class="text-right text-sm shrink-0"><p class="font-bold">${esc(p.xp)} XP</p><p class="text-xs text-light-on-surface-variant">★${t.bin} • ${t.sel}/6 misi${t.ev!=null&&typeof t.ev!='object'?' • evaluasi '+esc(t.ev):''}</p></div></div>`};
const tile=(v,l)=>`<div class="${card} items-center text-center !p-4"><p class="text-2xl font-bold text-light-primary">${v}</p><p class="text-xs text-light-on-surface-variant">${l}</p></div>`;
function tab(t){['beranda','peringkat','misi'].forEach(k=>{$('#ap-'+k).classList.toggle('hidden',k!=t);$('[data-tab="'+k+'"]').className=tabCls(k==t)})}
function lst(){const k=$('#ap-k').value,L=PL.filter(p=>!k||p.kelas==k);$('#ap-list').innerHTML=L.length?L.map(row).join(''):'<p class="text-center text-light-on-surface-variant py-6">Belum ada data siswa.</p>'}
function misiList(){$('#ad-list').innerHTML=XM.length?XM.map(m=>`<div class="${card} !flex-row items-center"><div class="flex-1 min-w-0"><p class="font-bold truncate">${esc(m.judul)}</p><p class="text-xs text-light-on-surface-variant">${m.soal.length} soal</p></div><button type="button" data-xdel="${esc(m.id)}" class="px-4 py-2 rounded-full border-2 border-light-error text-light-error text-sm font-bold">Hapus</button></div>`).join(''):'<p class="text-center text-light-on-surface-variant py-6">Belum ada misi tambahan.</p>'}
const form=on=>{$('#ad-form').classList.toggle('hidden',!on);$('#ad-list').classList.toggle('hidden',on);$('#ad-top').classList.toggle('hidden',on);if(on){$('#af-j').value=$('#af-m').value='';$('#af-err').textContent='';$('#af-q').innerHTML=qBlock(0)}};
async function apanel(){if(!(DB&&staff()))return go('admin-login');await Promise.all([loadPL(),load()]);await refresh();
 $('#ad-mode').textContent=ses.role=='admin'?'Admin':'Guru';const n=PL.length,xp=n?Math.round(PL.reduce((a,p)=>a+(+p.xp||0),0)/n):0,sl=n?(PL.reduce((a,p)=>a+stat(p).sel,0)/n).toFixed(1):0;
 $('#ap-beranda').innerHTML=`<div class="grid grid-cols-2 gap-3">${tile(n,'Siswa terdaftar')}${tile(xp,'Rata-rata XP')}${tile(sl+'/6','Rata-rata misi selesai')}${tile(XM.length,'Misi tambahan')}</div><h2 class="font-bold text-lg mt-2">Peringkat teratas</h2>${PL.slice(0,3).map(row).join('')||'<p class="text-center text-light-on-surface-variant py-4">Belum ada data siswa.</p>'}`;
 const ks=[...new Set(PL.map(p=>p.kelas).filter(Boolean))].sort();$('#ap-k').innerHTML='<option value="">Semua kelas</option>'+ks.map(k=>`<option>${esc(k)}</option>`).join('');lst();misiList();form(false);tab('beranda')}
function csv(){const k=$('#ap-k').value,L=PL.filter(p=>!k||p.kelas==k);const R=[['Peringkat','Nama','Kelas','Sekolah','XP','Bintang','Misi selesai','Skor evaluasi']].concat(L.map((p,i)=>{const t=stat(p);return[i+1,p.name,p.kelas,p.sekolah,p.xp,t.bin,t.sel,typeof t.ev=='object'?'':t.ev]}));
 const t=R.map(r=>r.map(c=>typeof c=='number'?String(c):'"'+String(c??'').replace(/^([=+\-@])/,"'$1").replace(/"/g,'""')+'"').join(';')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));a.download='hasil-siswa.csv';a.click()}
const addQ=()=>$('#af-q').insertAdjacentHTML('beforeend',qBlock($('#af-q').children.length));
async function saveM(){const g=s=>$(s).value.trim(),j=g('#af-j'),mt=g('#af-m');
 const qs=$$('#af-q .xq').map(b=>({q:b.querySelector('.xqq').value.trim(),o:[...b.querySelectorAll('.xqo')].map(i=>i.value.trim()),k:+(b.querySelector('input[type=radio]:checked')||{value:0}).value}));
 if(!j||mt.length<10||!qs.length||qs.some(s=>!s.q||s.o.some(o=>!o))){$('#af-err').textContent='Lengkapi judul, materi (min. 10 huruf), dan semua soal beserta 4 pilihannya.';sfx.no();return}
 try{await refresh();const r=await fetch(U('missions'),{method:'POST',headers:{...H(),Prefer:'return=minimal'},body:JSON.stringify({judul:j.slice(0,60),materi:mt.slice(0,4000),soal:qs})});
  if(!r.ok)throw new Error(r.status==401||r.status==403?'Tidak punya izin atau sesi berakhir. Masuk ulang.':'Gagal menyimpan ('+r.status+')');sfx.ok();toast('Misi tersimpan');await apanel();tab('misi')}catch(x){$('#af-err').textContent=x.message}}

/* ---- siswa: daftar & pemutar misi tambahan ---- */
function xlist(){const h=$('#s-peta-misi main')||$('#s-peta-misi');$('#ad-xm')&&$('#ad-xm').remove();if(!XM.length)return;
 h.insertAdjacentHTML('beforeend',`<section id="ad-xm" class="flex flex-col gap-3 mt-4"><h2 class="font-bold text-lg">Misi Tambahan</h2>${XM.map(m=>`<div class="${card} !flex-row items-center !p-4"><span class="material-symbols-outlined text-light-primary" aria-hidden="true">extension</span><div class="flex-1 min-w-0"><p class="font-bold truncate">${esc(m.judul)}</p><p class="text-xs text-light-on-surface-variant">${m.soal.length} soal</p></div><button type="button" data-xm="${esc(m.id)}" class="px-4 py-2 rounded-full bg-accent text-on-accent font-bold text-sm">Mulai</button></div>`).join('')}</section>`)}
function mx(){if(!play)return go('peta-misi');$('#mx-t').textContent=play.judul;
 $('#mx-b').innerHTML=`<div class="${card}"><p class="whitespace-pre-line leading-relaxed text-light-on-surface">${esc(play.materi)}</p></div><button id="mx-go" type="button" class="${btn}">Mulai kuis (${play.soal.length} soal)</button>`;$('#mx-go').onclick=()=>qz(0,0)}
function qz(i,ok){const s=play.soal[i];
 $('#mx-b').innerHTML=`<p class="text-sm font-semibold">Soal ${i+1} dari ${play.soal.length}</p><div class="${card}"><p class="font-bold text-light-on-surface">${esc(s.q)}</p></div>${s.o.map((o,j)=>`<button type="button" data-j="${j}" class="xo ${sec} text-left">${'ABCD'[j]}. ${esc(o)}</button>`).join('')}<p id="mx-f" class="text-sm font-semibold min-h-6"></p>`;
 $$('.xo').forEach(b=>b.onclick=()=>{const good=+b.dataset.j==s.k;$$('.xo').forEach(x=>{x.disabled=true;if(+x.dataset.j==s.k)x.classList.add('bg-success-container')});
  if(good){sfx.ok();ok++}else{sfx.no();b.classList.add('bg-light-error-container')}$('#mx-f').textContent=good?'Benar! 🎉':'Belum tepat.';
  setTimeout(()=>i+1<play.soal.length?qz(i+1,ok):fin(ok),1100)})}
function fin(ok){const n=play.soal.length,pc=Math.round(ok/n*100),st=pc>=90?3:pc>=60?2:pc>0?1:0;G.once('xm'+play.id,ok*10);if(st>=2)sfx.win();else sfx.star();
 $('#mx-b').innerHTML=`<div class="${card} items-center text-center"><p class="text-4xl" style="color:#F0B429" aria-label="${st} dari 3 bintang">${'★'.repeat(st)}<span style="color:#BFC9C2">${'★'.repeat(3-st)}</span></p><p class="text-2xl font-bold">${ok} dari ${n} benar</p><p class="text-sm text-light-on-surface-variant">+${ok*10} XP (dihitung sekali per misi)</p></div><button id="mx-back" type="button" class="${btn}">Kembali ke Peta Misi</button>`;$('#mx-back').onclick=()=>go('peta-misi')}


/* ---- layar Masuk (Profil Pemain Baru): daftar & masuk siswa dalam satu tampilan ---- */
let LM=false; // false = daftar akun baru, true = masuk ke akun yang sudah ada
const hasAcc=()=>!!ses&&!staff();
function mkInit(){if($('#mk-em'))return;const sc=$('#s-masuk section'),ls=$$(':scope > label',sc),f=ls[0].querySelector('input').className,lb=ls[0].className,sp=ls[0].querySelector('span').className;
 ls[2].insertAdjacentHTML('afterend',`<div id="mk-acc" class="flex flex-col gap-4"><p id="mk-note" class="hidden text-body-md rounded-lg p-3 bg-light-primary-container text-light-on-primary-container">Akun email belum aktif karena database belum tersambung (isi <b>config.js</b>). Sementara, kamu bisa bermain tanpa akun di perangkat ini.</p><label class="${lb}"><span class="${sp}">Email</span><input id="mk-em" type="email" inputmode="email" autocomplete="username" maxlength="100" placeholder="Contoh: luthfi@email.com" class="${f}"></label><label class="${lb}"><span class="${sp}">Kata sandi</span><input id="mk-pw" type="password" minlength="8" maxlength="72" autocomplete="new-password" placeholder="Minimal 8 karakter" class="${f}"></label></div>`);
 const b=sc.querySelector(':scope > button');b.removeAttribute('data-go');b.onclick=mkGo;
 b.insertAdjacentHTML('afterend','<p id="mk-err" class="text-body-md text-light-error min-h-5" role="alert"></p><button id="mk-sw" type="button" class="mx-auto text-body-md font-semibold text-light-primary underline"></button>')}
function mk(){mkInit();const sc=$('#s-masuk section'),has=hasAcc(),log=LM&&!has,ls=$$(':scope > label',sc),av=$('#av-pick');
 [ls[0],ls[1],ls[2],ls[3],av&&av.parentElement].forEach(e=>e&&e.classList.toggle('hidden',log));
 $('#mk-acc').classList.toggle('hidden',has);['#mk-em','#mk-pw'].forEach(q=>$(q).disabled=!DB);$('#mk-note').classList.toggle('hidden',DB);$('#mk-pw').autocomplete=log?'current-password':'new-password';
 $('h2',sc).textContent=log?'Masuk ke Akunmu':has?'Lengkapi Profilmu':'Profil Pemain Baru';
 sc.querySelector(':scope > button span:last-child').textContent=log?'Masuk':'Mulai bermain';
 const sw=$('#mk-sw');sw.classList.toggle('hidden',has||!DB);sw.textContent=log?'Belum punya akun? Daftar di sini':'Sudah punya akun? Masuk'}
const blank=()=>{Object.assign(S,{name:'',kelas:'',sekolah:'',xp:0,st:{},ev:0,seen:{},once:{}});['mat','gm','q','sp','sh','ul'].forEach(k=>S[k]={})};
async function mkGo(){const sc=$('#s-masuk section'),i=$$('#s-masuk input[type=text]'),ck=$('#s-masuk input[type=checkbox]'),em=$('#mk-em').value.trim(),pw=$('#mk-pw').value,b=sc.querySelector(':scope > button'),has=hasAcc(),log=LM&&!has,er=m=>{$('#mk-err').textContent=m;sfx.no()};
 $('#mk-err').textContent='';
 if(!log){if(!i[0].value.trim()||!i[1].value.trim()||!i[2].value.trim())return er('Isi nama, kelas, dan sekolah dulu ya!');if(!ck.checked)return er('Centang persetujuan dulu ya!')}

 if(!DB){S.name=i[0].value.trim();S.kelas=i[1].value.trim();S.sekolah=i[2].value.trim();save();return go('beranda')}
 if(!has){if(!/^\S+@\S+\.\S+$/.test(em))return er('Isi alamat email yang benar.');if(pw.length<8)return er('Kata sandi minimal 8 karakter.')}
 b.disabled=true;
 try{if(!has){const j=await auth(log?'token?grant_type=password':'signup',{email:em,password:pw});
   if(!j.access_token){LM=true;mk();$('#mk-err').textContent='Akun dibuat. Cek email untuk konfirmasi, lalu masuk.';return}
   const n=pack(j);setSes(n);n.role=await getRole();setSes(n);$('#mk-pw').value='';
   if(staff())return go('admin');
   if(S.id!==n.uid){if(log)blank();S.id=n.uid;save();if(log)await restore()}}
  if(log&&!S.name){LM=false;mk();return er('Akun ini belum punya profil. Lengkapi dulu ya!')}
  if(!log){S.name=i[0].value.trim();S.kelas=i[1].value.trim();S.sekolah=i[2].value.trim();save();sync();setTimeout(()=>{last='';push()},2500)}
  go('beranda')}
 catch(x){er(x.message)}finally{b.disabled=false}}

/* ---- klik & navigasi ---- */
document.addEventListener('click',async e=>{const c=s=>e.target.closest(s);
 if(c('#ad-adm'))return go(staff()?'admin':'admin-login');
 if(c('[data-xb]'))return go(c('[data-xb]').dataset.xb);
 if(c('#al-sw'))return go('masuk');
 if(c('#al-rg')){GR=!GR;return alogin()}
 if(c('#mk-sw')){LM=!LM;$('#mk-err').textContent='';return mk()}
 if(c('#al-go'))return doAuth();
 if(c('[data-tab]'))return tab(c('[data-tab]').dataset.tab);
 if(c('#ap-csv'))return csv();if(c('#ap-k'))return;
 if(c('#ad-new'))return form(true);if(c('#af-cancel'))return form(false);if(c('#af-add'))return addQ();if(c('#af-save'))return saveM();
 if(c('#ad-exit'))return adLogout()||go('splash');
 const d=c('[data-xdel]');if(d){if(!d.dataset.sure){d.dataset.sure=1;d.textContent='Yakin?';setTimeout(()=>{d.dataset.sure='';d.textContent='Hapus'},3000);return}
  try{await refresh();const r=await fetch(U('missions?id=eq.'+encodeURIComponent(d.dataset.xdel)),{method:'DELETE',headers:H()});if(!r.ok)throw new Error('Gagal menghapus ('+r.status+')');await apanel();tab('misi')}catch(x){toast(x.message)}return}
 const x=c('[data-xm]');if(x){play=XM.find(m=>String(m.id)==x.dataset.xm);if(play)go('misi-x')}});
document.addEventListener('change',e=>{if(e.target.id=='ap-k')lst()});
const r0=render;render=function(id){r0(id);const k=$('#s-'+id)?id:'splash';
 if(DB&&!ses&&!['splash','masuk','admin-login'].includes(k))return go(k=='admin'?'admin-login':'masuk');
 if(k=='admin'&&!(DB&&staff()))return go('admin-login');
 if(k=='masuk'&&DB&&ses&&!staff()&&S.name)return go('beranda');
 if(k=='masuk'&&!$('#ad-adm'))($('#s-masuk main')||$('#s-masuk')).insertAdjacentHTML('beforeend','<button id="ad-adm" type="button" class="mx-auto mt-4 flex items-center gap-1.5 text-sm font-semibold text-light-primary underline"><span class="material-symbols-outlined" aria-hidden="true">admin_panel_settings</span>Masuk sebagai Guru / Admin</button>');
 if(k=='peta-misi')load().then(xlist);if(k=='masuk')mk();if(k=='admin-login')alogin();if(k=='admin')apanel();if(k=='misi-x')mx();
 if(k=='admin-login'||k=='admin'||k=='misi-x')$('#nav').classList.add('hidden')};
const h0=location.hash.slice(1);if((DB&&!ses&&h0&&h0!='splash')||['masuk','peta-misi','admin-login','admin','misi-x'].includes(h0))render(h0);
})();
