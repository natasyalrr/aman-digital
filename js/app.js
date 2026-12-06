// Inti game: state, XP/level, navigasi, kuis, suara Obi, papan peringkat (Supabase)
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const shuf=a=>[...a].sort(()=>Math.random()-.5);
const MT=['Jaringan Aman','Kata Sandi','Malware dan Phishing','Informasi Privat dan Publik','Data Pribadi dan Identitas Digital','Rekam Jejak Digital'];
const LN=['Pemula Digital','Penjelajah Aman','Penjaga Siber','Pakar Keamanan'];
let S=(()=>{try{return JSON.parse(localStorage.getItem('ad2'))}catch(e){}})()||{name:'',kelas:'',sekolah:'',xp:0,streak:1,st:{},ev:0,seen:{},once:{},day:''};
S.id=S.id||(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(16).slice(2));S.once=S.once||{};S.seen=S.seen||{};S.m=S.m||1;S.mode='m';
const td=new Date().toDateString();
if(S.day!==td){S.streak=(S.day&&Date.now()-new Date(S.day).getTime()<1.9*864e5)?S.streak+1:1;S.day=td}
const save=()=>{try{localStorage.setItem('ad2',JSON.stringify(S))}catch(e){}};
const lvl=x=>Math.min(4,1+Math.floor(x/400)),done=()=>Object.keys(S.st).length;
const act=()=>{for(let i=1;i<=6;i++)if(!S.st[i])return i;return 0};
const R={qi:1,qn:5,qc:0,qs:0,qst:1,qxp:0,lvup:'',ex:0};let TB=1,LBS='k';
const pred=x=>x>=85?'Penjaga Siber':x>=70?'Penjelajah Aman':x>0?'Pemula Digital':'Belum dinilai';
const V={name:()=>S.name||'Teman',kelas:()=>S.kelas||'-',sekolah:()=>S.sekolah||'-',xp:()=>S.xp,lv:()=>lvl(S.xp),lvn:()=>LN[lvl(S.xp)-1],nl:()=>lvl(S.xp)+1,xpleft:()=>lvl(S.xp)*400-S.xp,streak:()=>S.streak,done:()=>done(),pct:()=>Math.round(done()/6*100),active:()=>act()?MT[act()-1]:'Semua misi selesai!',ev:()=>S.ev,pred:()=>pred(S.ev),lulus:()=>S.ev>=70?'Lulus':'Belum Lulus',date:()=>new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}),stars:()=>Object.values(S.st).reduce((a,b)=>a+b,0),qs:()=>R.qs,qc:()=>R.qc,qn:()=>R.qn,qi:()=>R.qi,qst:()=>R.qst,qxp:()=>R.qxp,lvup:()=>R.lvup,ex:()=>R.ex,m:()=>S.m,mt:()=>MT[S.m-1],mm:()=>S.mode=='eval'?'Evaluasi':'Misi '+S.m,tab:()=>TB,rank:()=>R.rank||1,tot:()=>R.tot||1};
let TN=[];
function collect(){const w=document.createTreeWalker($('#app'),4);let n;while(n=w.nextNode())if(/\{\w+\}/.test(n.nodeValue))TN.push([n,n.nodeValue])}
function bind(){TN.forEach(([n,t])=>{n.nodeValue=t.replace(/\{(\w+)\}/g,(m,k)=>V[k]?V[k]():m);if(t.trim()=='{lvup}')n.parentElement.style.display=n.nodeValue?'':'none'});
 const p=$('#xpbar');if(p)p.style.width=(S.xp%400)/4+'%';const g=$('#pgbar');if(g)g.style.width=V.pct()+'%';
 const ni=$('#nickname-input');if(ni&&document.activeElement!==ni)ni.value=S.name}
const IM=(r=document)=>$$('img[data-i]',r).forEach(i=>i.src=IMG[i.dataset.i]||IMG.obi);
/* suara */
let mute=false,ac,VI=+(localStorage.getItem('advs')||0);const VS=[['Imut',1.45,1.05],['Ceria',1.25,1],['Normal',1,1]];
let sayT;
function say(t,end){if(mute||!window.speechSynthesis)return;speechSynthesis.cancel();clearTimeout(sayT);
 sayT=setTimeout(()=>{const vs=VS[VI],vl=speechSynthesis.getVoices().filter(v=>/^id/i.test(v.lang)).sort((a,b)=>/female|wanita|gadis|damayanti|google/i.test(b.name)-/female|wanita|gadis|damayanti|google/i.test(a.name))[0];
  const ps=(String(t).replace(/<[^>]+>/g,'').match(/[^.!?]+[.!?]*/g)||[]).map(s=>s.trim()).filter(Boolean);
  ps.forEach((s,i)=>{const u=new SpeechSynthesisUtterance(s);u.lang='id-ID';if(vl)u.voice=vl;u.pitch=vs[1];u.rate=vs[2];u.volume=1;if(end&&i==ps.length-1)u.onend=end;speechSynthesis.speak(u)})},150)}
function tone(f,d,t=0,ty='triangle'){if(mute)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;o.connect(g);g.connect(ac.destination);const s=ac.currentTime+t;g.gain.setValueAtTime(.12,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.start(s);o.stop(s+d)}catch(e){}}
const sfx={tap:()=>tone(720,.05),ok:()=>[660,880,1320].forEach((f,i)=>tone(f,.15,i*.09)),no:()=>[320,230].forEach((f,i)=>tone(f,.2,i*.12,'sawtooth')),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.22,i*.12))};
function toast(m){const t=$('#toast');t.textContent=m;t.style.opacity=1;t.style.transform='translate(-50%,0)';clearTimeout(toast.h);toast.h=setTimeout(()=>{t.style.opacity=0;t.style.transform='translate(-50%,-20px)'},2200)}
function addXp(n){if(!n)return;const b=lvl(S.xp);S.xp+=n;save();sync();toast('+'+n+' XP ⚡');if(lvl(S.xp)>b){setTimeout(()=>toast('Naik ke Level '+lvl(S.xp)+'! 🎉'),1200);sfx.win()}bind()}
const CD={};
const G={s:S,once(k,x){if(S.once[k])return;S.once[k]=1;addXp(x)},card(k,id,ok){CD[k]=CD[k]||{};CD[k][id]=1;if(ok)G.once(k+id,3);if(Object.keys(CD[k]).length>=12)G.once('bagikan',15)},done(k,sc){if(sc===6)G.once(k,20)},tab(t){TB=$$('.mode-tab').indexOf(t)+1;bind()}};
window.G=G;
/* pilihan ganda */
const L='ABC';
const optH=(t,i)=>`<button type="button" class="opt w-full text-left bg-light-surface-container-lowest rounded-xl border-2 border-light-outline-variant p-4 flex items-center gap-3.5 hover:border-light-primary transition-colors"><span class="w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface font-headline text-title-md flex items-center justify-center shrink-0">${L[i]}</span><span class="text-body-lg text-light-on-surface">${t}</span></button>`;
function mark(b,ok){b.className='opt w-full text-left rounded-xl border-2 p-4 flex items-center gap-3.5 '+(ok?'bg-success-container border-success':'bg-light-error-container border-light-error');const s=b.firstChild;s.className=s.className.replace('bg-light-surface-container',ok?'bg-success':'bg-light-error').replace('text-light-on-surface','text-white');b.insertAdjacentHTML('beforeend',`<span class="ml-auto font-label text-label-sm ${ok?'text-success':'text-light-error'}">${ok?'BENAR':'SALAH'}</span>`)}
function mc(box,opts,ci,cb){box.innerHTML=opts.map(optH).join('');let lock=0;const bs=$$('.opt',box);bs.forEach((b,i)=>b.onclick=()=>{if(lock)return;lock=1;const ok=i==ci;mark(b,ok);if(!ok)mark(bs[ci],1);cb(ok)})}
function fb(el,ok,title,desc,xp){el.className=(ok?'bg-success-container text-on-success-container border-success':'bg-light-error-container text-light-on-error-container border-light-error')+' rounded-xl border-2 p-4 flex items-center gap-3.5';el.innerHTML=`<img data-i="${ok?'happy':'semangat'}" class="w-16 h-16 rounded-full object-cover border-2 ${ok?'border-success':'border-light-error'} shrink-0"><div class="flex flex-col gap-1 flex-1"><div class="flex items-center justify-between gap-2 flex-wrap"><h2 class="font-headline text-title-md">${title}</h2>${xp?`<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm"><span class="material-symbols-outlined text-body-md">bolt</span>+${xp} XP</span>`:''}</div><p class="text-body-md">${desc}</p></div>`;IM(el);el.classList.remove('hidden')}
/* bank soal [misi, tanya, pilihan, benar, alasan] */
const B=[
[1,'Kamu sedang di kafe dan ingin membuka portal nilai sekolah. Jaringan mana yang paling aman digunakan?',['Wi-Fi gratis kafe tanpa kata sandi','Paket data seluler pribadi (4G/5G)','Wi-Fi publik yang meminta login media sosial'],1,'Jaringan seluler pribadi terenkripsi langsung ke operator, jauh lebih aman dibanding Wi-Fi terbuka.'],
[1,'Apa tanda situs aman saat kamu memasukkan sandi?',['Banyak iklan berkedip','Alamat diawali https:// dan ada gembok','Ada tulisan GRATIS besar'],1,'HTTPS dan ikon gembok menandakan data dikirim terenkripsi.'],
[1,'Ponselmu tersambung otomatis ke Wi-Fi asing. Sebaiknya bagaimana?',['Matikan sambung otomatis','Biarkan saja','Bagikan sandinya ke teman'],0,'Sambung otomatis bisa membawamu ke jaringan palsu tanpa sadar.'],
[1,'Transaksi atau akun sekolah paling aman lewat...',['Wi-Fi tetangga tanpa sandi','Jaringan seluler pribadi','Komputer umum tanpa logout'],1,'Jaringan pribadi lebih sulit disadap penyusup.'],
[1,'Mengapa Wi-Fi terbuka berbahaya?',['Baterai cepat habis','Penyusup bisa mengintip data yang dikirim','Selalu lambat'],1,'Tanpa sandi dan enkripsi, data bisa dibaca orang lain di jaringan yang sama.'],
[2,'Mana kata sandi yang paling kuat?',['nama123','Kucing#Hijau47!','12345678'],1,'Panjang, campuran huruf, angka, dan simbol membuatnya sulit ditebak.'],
[2,'Bolehkah memakai satu sandi yang sama untuk semua akun?',['Boleh agar mudah ingat','Tidak, satu akun satu sandi unik','Boleh kalau ada angkanya'],1,'Jika satu akun bocor, akun lain ikut terancam.'],
[3,'Ada pesan hadiah mendadak dengan tautan aneh. Tindakanmu?',['Klik cepat sebelum hangus','Jangan klik, blokir dan laporkan','Teruskan ke semua teman'],1,'Hadiah mendadak dan mendesak adalah ciri khas phishing.'],
[3,'Malware yang menyamar sebagai game gratis disebut...',['Trojan','Adware','Firewall'],0,'Trojan menyamar sebagai aplikasi aman padahal berbahaya.'],
[4,'Mana yang aman dibagikan ke publik?',['Nomor HP','Karya poster lomba sekolah','Kode OTP'],1,'Karya tanpa data sensitif aman dijadikan portofolio.'],
[4,'Kode OTP sebaiknya...',['Dibagikan ke teman dekat','Dirahasiakan dari siapa pun','Diposting sebagai story'],1,'OTP adalah kunci rahasia sekali pakai untuk akunmu.'],
[5,'Data apa yang tidak boleh ada di bio media sosial?',['Hobi membaca','Alamat rumah dan nomor HP','Warna favorit'],1,'Alamat dan nomor HP rawan disalahgunakan orang asing.'],
[5,'Foto seragam dengan nama sekolah plus lokasi aktif berisiko...',['Membuat akun viral','Orang asing melacak keberadaanmu','Menghemat kuota'],1,'Gabungan data itu memudahkan pelacakan (doxing).'],
[6,'Rekam jejak digital adalah...',['Catatan aktivitas yang tertinggal saat memakai internet','Daftar PR sekolah','Kecepatan internet'],0,'Unggahan, komentar, dan riwayat menjadi jejak yang bisa dilacak.'],
[6,'Unggahan yang sudah dihapus...',['Pasti hilang selamanya','Bisa saja sudah disimpan atau di-screenshot orang lain','Tidak bisa dilihat siapa pun'],1,'Pikir dulu sebelum unggah, karena jejak sulit dihapus total.'],
[2,'Berapa panjang minimal kata sandi yang baik?',['3 karakter','Minimal 8 karakter','Cukup 1 karakter'],1,'Makin panjang sandi, makin lama peretas menebaknya.'],
[2,'Apa fungsi 2FA (verifikasi dua langkah)?',['Menambah lapisan keamanan selain sandi','Mempercepat internet','Menghapus sandi lama'],0,'Meski sandi bocor, akun tetap terlindungi kode tambahan.'],
[2,'Di mana tempat aman menyimpan sandi?',['Ditempel di layar ponsel','Di pengelola sandi atau diingat sendiri','Dikirim ke grup kelas'],1,'Sandi tidak boleh terlihat atau dibagikan ke orang lain.'],
[3,'Apa ciri pesan phishing?',['Mendesak, berhadiah, dan tautan aneh','Berisi salam dari guru','Ada nama lengkap kamu dan kelas'],0,'Penipu membuat korban panik agar cepat mengklik.'],
[3,'Malware yang mengunci data dan meminta tebusan disebut...',['Adware','Ransomware','Worm'],1,'Ransomware mengenkripsi file lalu meminta uang tebusan.'],
[3,'Cara menghindari malware dari aplikasi?',['Unduh dari toko resmi','Instal file .apk dari teman','Matikan semua pembaruan'],0,'Toko resmi memeriksa aplikasi sebelum dipublikasikan.'],
[4,'Jadwal piket kelas cocok dibagikan ke...',['Seluruh internet','Grup kelas saja','Orang asing'],1,'Informasi terbatas cukup dibagikan ke kelompok yang berkepentingan.'],
[4,'Lokasi real-time saat sedang sendirian sebaiknya...',['Dibagikan ke publik','Dirahasiakan','Diposting tiap jam'],1,'Lokasi langsung bisa membahayakan keselamatanmu.'],
[4,'Foto kartu pelajar lengkap dengan NISN termasuk informasi...',['Privat','Publik','Bebas dibagikan'],0,'Data identitas resmi rawan disalahgunakan.'],
[5,'Mana yang termasuk data pribadi?',['Warna favorit','Nomor HP dan alamat rumah','Nama hewan di game'],1,'Nomor HP dan alamat bisa dipakai untuk melacak atau menipumu.'],
[5,'Sebelum mengunggah foto sebaiknya...',['Cek apakah ada alamat atau nama sekolah terlihat','Langsung unggah','Aktifkan tag lokasi'],0,'Detail kecil di foto bisa membocorkan identitasmu.'],
[5,'Doxing adalah...',['Menyebarkan data pribadi seseorang tanpa izin','Mengunduh film','Membuat akun baru'],0,'Doxing membahayakan korban dan bisa berurusan dengan hukum.'],
[6,'Komentar kasar di media sosial akan...',['Hilang dalam sehari','Menjadi bagian rekam jejak digitalmu','Tidak pernah terbaca'],1,'Komentar tersimpan dan bisa dilihat kembali kapan saja.'],
[6,'Cara menjaga rekam jejak digital positif?',['Berpikir sebelum mengunggah','Mengunggah apa saja','Memakai akun orang lain'],0,'Jejak positif membangun reputasi baikmu.'],
[6,'Pengaturan privasi sebaiknya diperiksa...',['Sekali seumur hidup','Secara rutin','Tidak perlu'],1,'Aplikasi sering memperbarui pengaturan, jadi cek berkala.']];
let Q={};
const prep=q=>{const ix=shuf([0,1,2]);return{q,o:ix.map(i=>q[2][i]),c:ix.indexOf(q[3])}};
function startQuiz(){const ev=S.mode=='eval';const l=(ev?shuf(B).slice(0,8):B.filter(q=>q[0]==S.m)).map(prep);Q={l,i:0,ok:0,xp:0};R.qn=l.length;showQ()}
function showQ(){const p=Q.l[Q.i],q=p.q,last=Q.i==Q.l.length-1;R.qi=Q.i+1;$('#s-kuis h1').textContent=q[1];$('#qbar').style.width=(R.qi/Q.l.length*100)+'%';
 const nx=$('#qnext button');nx.classList.add('hidden');$('#quiz-feedback').classList.add('hidden');
 mc($('#s-kuis [aria-label="Pilihan jawaban"]'),p.o,p.c,ok=>{let g=0;if(ok){Q.ok++;if(!S.seen[q[1]]){S.seen[q[1]]=1;g=10}}Q.xp+=g;addXp(g);
  fb($('#quiz-feedback'),ok,ok?`BENAR! Mantap, ${S.name}!`:`SALAH — Tetap Semangat, ${S.name}!`,q[4],g);sfx[ok?'ok':'no']();say((ok?'Benar! ':'Yah, kurang tepat. ')+q[4]);
  nx.querySelector('span').textContent=last?'Lihat Hasil Kuis':'Soal Berikutnya';nx.classList.remove('hidden');nx.onclick=()=>last?finish():(Q.i++,showQ(),scrollTo(0,0))});
 bind();say(q[1])}
function finish(){const n=Q.l.length,qs=Math.round(Q.ok/n*100);R.qs=qs;R.qc=Q.ok;R.qn=n;sfx.win();
 if(S.mode=='eval'){S.ev=Math.max(S.ev,qs);R.ex=0;if(qs>=70&&!S.once.evx){R.ex=100;G.once('evx',100)}save();go('hasil-evaluasi');return}
 const st=qs>=90?3:qs>=60?2:1;R.qst=st;let bonus=S.st[S.m]?0:st*10;S.st[S.m]=Math.max(S.st[S.m]||0,st);const b=lvl(S.xp);addXp(bonus);R.qxp=Q.xp+bonus;R.lvup=lvl(S.xp)>b?'Naik ke level '+lvl(S.xp)+'!':'';save();go('hasil-kuis')}
/* studi kasus */
const C={};
function initCase(id,ci){const sc=$('#s-'+id),sec=$('[aria-label^="Pertanyaan"]',sc),bs=$$('button',sec);const tx=bs.map(b=>b.textContent.replace(/\s+/g,' ').trim().replace(/^[ABC] /,'').replace(/ ?check_circle BENAR$/,''));bs.forEach(b=>b.remove());const box=document.createElement('div');box.className='flex flex-col gap-3';sec.append(box);C[id]={tx,ci,box,fb:$('section[id$="feedback"]',sc),ok:$('#'+id.replace('kasus-','')+'-desc',sc)};C[id].d=C[id].fb.querySelector('p').textContent.trim()}
function resetCase(id){const c=C[id];c.fb.classList.add('hidden');mc(c.box,c.tx,c.ci,ok=>{fb(c.fb,ok,ok?`BENAR! Pilihan Bijak, ${S.name}!`:'Hmm, belum tepat. Coba pikirkan lagi ya!',ok?c.d:'Ingat: jangan bagikan data pribadi dan hindari Wi-Fi publik untuk akun penting.',ok?15:0);if(ok)G.once(id,15);sfx[ok?'ok':'no']();say(ok?c.d:'Hmm, belum tepat. Coba pikirkan lagi ya!')})}
/* detektif tautan */
let DC;
function initDet(){DC=$$('#s-detektif-tautan .link-card');const t=DC[2];[0,1].forEach(i=>{const o=DC[i],tag=o.querySelector('span').textContent,p=o.querySelector('p').innerHTML,n=t.cloneNode(true);n.dataset.answer=o.dataset.answer;n.dataset.explain=o.dataset.explain;n.querySelector('span').textContent=tag;n.querySelector('p').innerHTML=p;o.replaceWith(n);DC[i]=n});DC.forEach(c=>c._h=c.innerHTML);
 $$('#s-detektif-tautan [aria-label^="Daftar"]')[0].addEventListener('click',e=>{const b=e.target.closest('.choice-btn');if(!b)return;const c=b.closest('.link-card');if(c.dataset.done)return;c.dataset.done=1;const ok=b.dataset.choice==c.dataset.answer;
  $$('.choice-btn',c).forEach(x=>x.className='choice-btn py-2 px-2 rounded-lg border font-label text-label-sm '+(x==b?(ok?'border-success border-2 bg-success-container text-on-success-container':'border-light-error border-2 bg-light-error-container text-light-on-error-container'):'border-light-outline-variant bg-light-surface-container-low text-light-on-surface opacity-60'));
  const sp=c.querySelector('.status-pill');sp.textContent=b.dataset.choice;sp.className='status-pill px-2.5 py-0.5 rounded-full font-label text-label-sm '+(ok?'bg-success-container text-on-success-container':'bg-light-error-container text-light-on-error-container');
  const f=c.querySelector('.feedback-box');f.className='feedback-box rounded-lg p-3 flex items-start gap-2 '+(ok?'bg-success-container text-on-success-container':'bg-light-error-container text-light-on-error-container');f.innerHTML=`<span class="material-symbols-outlined">${ok?'check_circle':'cancel'}</span><p class="text-body-md"><strong>${ok?'BENAR!':'KURANG TEPAT (seharusnya '+c.dataset.answer+').'}</strong> ${c.dataset.explain}</p>`;
  if(ok)G.once('det'+DC.indexOf(c),5);sfx[ok?'ok':'no']();say((ok?'Benar! ':'Kurang tepat. ')+c.dataset.explain);const n=DC.filter(x=>x.dataset.done).length;$('#detektif-progress').textContent=n+' / 6';if(n==6){G.once('detektif',15);setTimeout(()=>toast('Semua pesan diperiksa! 🕵️'),900)}})}
function resetDet(){DC.forEach(c=>{c.innerHTML=c._h;delete c.dataset.done});$('#detektif-progress').textContent='0 / 6'}
/* materi */
const MD=[
['Sandi Kuat, Akun Aman','Kunci Digital Milikmu','Kata sandi adalah kunci akunmu. Sandi yang panjang dan unik membuat peretas sulit menebak, jadi jangan pakai tanggal lahir atau nama sendiri.','Bayangkan sandi seperti gembok rumah. Semakin rumit gemboknya, semakin sulit dibobol. Pakai huruf besar, huruf kecil, angka, dan simbol ya!',[['Panjang:','Pakai minimal 8 karakter, makin panjang makin baik.'],['Campur:','Gabungkan huruf besar, kecil, angka, dan simbol.'],['Unik:','Satu akun, satu sandi. Jangan dipakai berulang.']],['Nama123','Kucing#Hijau47!',1,'Tepat! Sandi panjang dengan campuran simbol jauh lebih kuat.','Hati-hati! Sandi pendek dan mudah ditebak gampang dibobol.']],
['Waspada Malware dan Phishing','Kenali Jebakan Digital','Malware adalah perangkat lunak berbahaya, sedangkan phishing adalah penipuan lewat pesan atau tautan palsu untuk mencuri data loginmu.','Kalau ada pesan hadiah yang terburu-buru, tarik napas dulu! Cek pengirim dan alamat tautannya sebelum mengklik.',[['Cek pengirim:','Jangan percaya nomor atau akun asing.'],['Cek tautan:','Waspada domain aneh dan tautan singkat.'],['Jangan instal sembarangan:','Hindari file .apk dari sumber tidak resmi.']],['https://smpn1-nusantara.sch.id','http://hadiah-kilat99.xyz',0,'Tepat! Domain resmi sekolah dan HTTPS lebih tepercaya.','Hati-hati! Domain aneh dan hadiah mendadak itu jebakan phishing.']],
['Bagikan atau Tahan?','Informasi Privat dan Publik','Tidak semua informasi pantas dibagikan. Ada informasi publik, terbatas untuk teman atau guru, dan privat yang harus kamu simpan sendiri.','Sebelum mengunggah, tanya dirimu: siapa saja yang bisa melihat ini, dan apakah aku nyaman kalau semua orang tahu?',[['Publik:','Karya dan prestasi tanpa data sensitif.'],['Terbatas:','Jadwal atau tugas untuk grup yang tepat.'],['Privat:','OTP, sandi, alamat rumah, dan lokasi langsung.']],['Foto piala juara','Kode OTP',0,'Tepat! Prestasi aman dibagikan, OTP wajib rahasia.','Hati-hati! OTP adalah kunci rahasia yang tidak boleh dibagikan.']],
['Jaga Data Pribadi','Identitas Digital Aman','Nama lengkap, nomor HP, alamat, dan nama sekolah bisa dirangkai orang asing untuk melacak atau menipumu.','Identitas digitalmu seperti kartu nama. Hanya bagikan yang perlu, dan hanya kepada orang yang tepat.',[['Saring:','Cek foto agar tidak memuat alamat atau nomor HP.'],['Matikan:','Nonaktifkan tag lokasi saat mengunggah.'],['Batasi:','Atur akun menjadi privat.']],['Akun privat, lokasi mati','Akun publik, lokasi aktif',0,'Tepat! Akun privat membatasi siapa yang bisa melihat.','Hati-hati! Lokasi aktif dan akun publik memudahkan pelacakan.']],
['Rekam Jejak Digital','Jejak yang Tertinggal','Setiap unggahan, komentar, dan pencarian meninggalkan jejak. Jejak ini bisa dilihat orang lain bahkan bertahun-tahun kemudian.','Anggap internet seperti semen basah: jejak kakimu menetap. Jadi pikir dulu sebelum mengunggah.',[['Pikir dulu:','Apakah unggahan ini membuatmu bangga nanti?'],['Hormati:','Jangan menyebar foto atau aib orang lain.'],['Rutin cek:','Periksa pengaturan privasi akunmu.']],['Unggah yang positif','Unggah saat marah',0,'Tepat! Jejak positif membangun reputasi baikmu.','Hati-hati! Unggahan saat emosi sering disesali dan sulit dihapus.']]];
let MN,MB;
function setMateri(){if(!MN){MN=[$('#panel-gambar h2'),$('#panel-gambar header p'),$('#panel-gambar>p'),$$('#panel-dengar p').pop(),$('#panel-baca h2'),...$$('#panel-baca li>span:last-child'),$('#panel-coba h2'),$('#panel-coba>div p')||$('#panel-coba p')];MB=MN.map(n=>n.innerHTML)}
 const m=S.m,d=MD[m-2];MN.forEach((n,i)=>n.innerHTML=MB[i]);
 const im=$$('#s-materi img');im[0].dataset.i='m'+m;if(m>1){const[t,st,tx,nr,r,c]=d;MN[0].textContent=t;MN[1].textContent=st;MN[2].textContent=tx;MN[3].textContent='"'+nr+'"';MN[4].textContent=t;r.forEach((x,i)=>MN[5+i].innerHTML=`<strong>${x[0]}</strong> ${x[1]}`);MN[8].textContent='Coba Pilih yang Aman!';MN[9].textContent='Ketuk salah satu pilihan di bawah:'}
 const bt=$$('.try-wifi');bt.forEach((b,i)=>{b.dataset.safe=m>1?String(d[5][2]==i):b.dataset.safe;if(m>1)b.querySelector('span').textContent=d[5][i]});
 $$('#s-materi img[alt*="aturan"]').forEach(x=>x.dataset.i=m>1?'m'+m:'rules');IM($('#s-materi'));$('#try-feedback').className='hidden';$('#tab-gambar').click();bind()}
window.CB=()=>S.m>1?{ok:MD[S.m-2][5][3],bad:MD[S.m-2][5][4]}:{ok:'Tepat! Hotspot pribadi dengan kata sandi jauh lebih aman.',bad:'Hati-hati! Jaringan terbuka tanpa sandi rawan disadap.'};
/* peta misi */
let P;
function renderPeta(){const A=$$('#s-peta-misi article');if(!P){const pk=a=>({a:a.className,i:a.querySelector('img').className,b:a.querySelectorAll('span')[0].className,n:a.querySelectorAll('span')[1].className,h:a.querySelector('h2').className});P={d:pk(A[0]),a:pk(A[3]),o:pk(A[4]),sd:A[0].querySelector('[aria-label]').cloneNode(true)};P.sf=P.sd.firstElementChild.className;P.se=A[1].querySelector('[aria-label]').lastElementChild.className}
 const ac=act();A.forEach((a,i)=>{const n=i+1,s=S.st[n]?'d':n==ac?'a':'o',p=P[s],sp=a.querySelectorAll('span');a.className=p.a;a.querySelector('img').className=p.i;sp[0].className=p.b;sp[0].textContent=s=='d'?'Selesai':s=='a'?'Aktif':'Terbuka';sp[1].className=p.n;a.querySelector('h2').className=p.h;
  let st=a.querySelector('[aria-label]');if(!st){st=P.sd.cloneNode(true);a.querySelector('h2').after(st)}
  const c=S.st[n]||0;st.setAttribute('aria-label',c+' dari 3 bintang');st.className=P.sd.className;[...st.children].forEach((x,j)=>x.className=j<c?P.sf:P.se)});bind()}
/* peringkat */
const CFG=window.AD_CONFIG||{},DB=!!(CFG.SUPABASE_URL&&CFG.SUPABASE_KEY);
const HD={apikey:CFG.SUPABASE_KEY,Authorization:'Bearer '+CFG.SUPABASE_KEY,'Content-Type':'application/json'};
if(/^sb_/.test(CFG.SUPABASE_KEY||''))delete HD.Authorization; // kunci format baru bukan JWT: kirim lewat header apikey saja
let syncT;
function sync(){if(!DB||!S.name)return;clearTimeout(syncT);syncT=setTimeout(()=>fetch(CFG.SUPABASE_URL+'/rest/v1/players?on_conflict=id',{method:'POST',headers:{...HD,Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:S.id,name:S.name.slice(0,30),kelas:S.kelas.slice(0,20),sekolah:S.sekolah.slice(0,60),xp:Math.min(S.xp,5000),updated_at:new Date().toISOString()})}).catch(()=>{}),800)}
async function loadPlayers(){if(!DB)return[];try{const r=await fetch(CFG.SUPABASE_URL+'/rest/v1/players?select=id,name,kelas,sekolah,xp&order=xp.desc&limit=200',{headers:HD});return r.ok?await r.json():[]}catch(e){return[]}}
const nz=s=>(s||'').trim().toLowerCase();
let LR,TH,TN2,lbWarn;
async function renderLB(){if(!LR){LR=$('#s-peringkat [aria-label^="Daftar"]');TH=LR.children[0].cloneNode(true);TN2=LR.children[1].cloneNode(true)}
 if(!DB&&!lbWarn){lbWarn=1;toast('Database belum tersambung: hanya kamu yang tampil')}
 let o=(await loadPlayers()).filter(p=>p.id!==S.id&&(LBS=='a'||(nz(p.sekolah)==nz(S.sekolah)&&(LBS=='s'||nz(p.kelas)==nz(S.kelas)))));
 const l=[...o.map(p=>({n:p.name,k:p.kelas,x:p.xp})),{n:S.name||'Teman',k:S.kelas,x:S.xp,me:1}].sort((a,b)=>b.x-a.x);LR.innerHTML='';
 l.forEach((p,i)=>{const r=(p.me?TH:TN2).cloneNode(true),s=$$('span',r),q=$$('p',r);s[0].textContent=i+1;q[0].textContent=p.n+(p.me?' (Kamu)':'');q[1].textContent=p.k+' • Level '+lvl(p.x);s[1].textContent=p.x+' XP';LR.append(r)});
 R.rank=l.findIndex(p=>p.me)+1;R.tot=l.length;const pd=$$('#s-peringkat [aria-label^="Podium"]>div>div'),pl=[...l];while(pl.length<3)pl.push({n:'—',x:'—',none:1});
 [1,0,2].forEach((r,i)=>{const p=pl[r],e=pd[i];e.querySelector('img').dataset.i=p.me?'avNat':'obi';e.querySelector('p').textContent=p.n;e.querySelector('div span:last-child').textContent=p.none?'—':'#'+(r+1)+' • '+p.x});IM($('#s-peringkat'));bind()}
/* navigasi */
let A_,cur='';
const TABM={beranda:'beranda','peta-misi':'peta-misi',peringkat:'peringkat','evaluasi-sertifikat':'evaluasi-sertifikat','hasil-evaluasi':'evaluasi-sertifikat','info-guru':'info-guru',lkpd:'info-guru'};
const go=t=>{const[id,h]=t.split('#');A_=h;if(location.hash==='#'+id)render(id);else location.hash=id};
let NS;
function render(id){if(!$('#s-'+id))id='splash';cur=id;speechSynthesis&&speechSynthesis.cancel();$$('.scr').forEach(e=>e.classList.add('hidden'));$('#s-'+id).classList.remove('hidden');
 const nav=$('#nav');nav.classList.toggle('hidden',id=='splash'||id=='masuk');
 const tid={'peta-misi':'peta-misi',materi:'peta-misi',kuis:'peta-misi','hasil-kuis':'peta-misi','evaluasi-sertifikat':'evaluasi-sertifikat','hasil-evaluasi':'evaluasi-sertifikat','info-guru':'info-guru','lkpd-digital':'info-guru','mode-mandiri-refleksi':'info-guru','panduan-glosarium':'info-guru',peringkat:'peringkat',beranda:'beranda','nasihat-obi':'beranda'}[id]||'peta-misi';
 $$('a',nav).forEach(a=>{const on=a.dataset.go==tid,s=on?NS.a:NS.i;a.className=s[0];[...a.children].forEach((c,i)=>c.className=s[i+1]);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 const E={beranda(){S.m=act()||S.m;say(`Halo ${S.name}! Aku Obi. Yuk taklukkan misi keamanan digital hari ini!`)},'peta-misi':renderPeta,materi:setMateri,kuis:startQuiz,'uji-kata-sandi'(){S.m=2},'detektif-tautan'(){S.m=3;resetDet()},'bagikan-tahan'(){S.m=4},'kasus-bima'(){S.m=1;resetCase('kasus-bima')},'kasus-dimas'(){S.m=5;resetCase('kasus-dimas')},peringkat:renderLB,'nasihat-obi'(){say($('#s-nasihat-obi h2').textContent)},'hasil-kuis'(){$$('#s-hasil-kuis [aria-label$="diraih"] span').forEach((s,i)=>s.style.opacity=i<R.qst?1:.25);say(`Hebat ${S.name}! Skormu ${R.qs}. Kamu dapat ${R.qst} bintang!`)},'hasil-evaluasi'(){say(`Selamat ${S.name}! Nilai evaluasimu ${S.ev}.`)},'lkpd-digital'(){const i=$$('#s-lkpd-digital input');i[0].value=S.name;i[1].value=S.kelas},masuk(){const i=$$('#s-masuk input[type=text]');i[0].value=S.name;i[1].value=S.kelas;i[2].value=S.sekolah}};
 E[id]&&E[id]();bind();save();if(A_&&$('#'+A_)){$('#'+A_).scrollIntoView();A_=0}else scrollTo(0,0)}
addEventListener('hashchange',()=>render(location.hash.slice(1)));
document.addEventListener('click',e=>{if(e.target.closest('button,a,[data-go]'))sfx.tap();const g=e.target.closest('[data-go]');
 if(g){e.preventDefault();if(g.dataset.m)S.m=+g.dataset.m;const t=g.dataset.go;if(t=='kuis')S.mode=g.closest('#s-evaluasi-sertifikat')?'eval':'m';go(t);return}
 if(e.target.closest('[data-back]'))history.length>1?history.back():go('beranda')});
/* init */
IM();
$$('#s-peta-misi article').forEach((a,i)=>$$('button',a).forEach(b=>b.dataset.m=i+1));
$('#qnext button').removeAttribute('data-go');
initCase('kasus-bima',1);initCase('kasus-dimas',0);initDet();collect();
$('#nickname-input').addEventListener('input',e=>{S.name=e.target.value.trim();save();sync();bind()});
(()=>{const b=$$('#s-masuk button').pop(),i=$$('#s-masuk input[type=text]'),ck=$('#s-masuk input[type=checkbox]');b.removeAttribute('data-go');b.onclick=()=>{if(!i[0].value.trim()||!i[1].value.trim()||!i[2].value.trim())return toast('Isi nama, kelas, dan sekolah dulu ya!');if(!ck.checked)return toast('Centang persetujuan dulu ya!');S.name=i[0].value.trim();S.kelas=i[1].value.trim();S.sekolah=i[2].value.trim();save();sync();go('beranda')}})();
(()=>{const ts=$$('#s-peringkat [role=tab]'),ac=ts[0].className,ic=ts[1].className;ts.forEach((t,i)=>t.onclick=()=>{LBS='ksa'[i];ts.forEach(x=>{x.className=x==t?ac:ic;x.setAttribute('aria-selected',x==t)});renderLB()});$('#btn-refresh').onclick=()=>{renderLB();toast('Peringkat diperbarui ✅')}})();
(()=>{const n=$$('#nav a'),a=n.find(x=>x.getAttribute('aria-current')),i=n.find(x=>!x.getAttribute('aria-current')),f=x=>[x.className,...[...x.children].map(c=>c.className)];NS={a:f(a),i:f(i)}})();
$('#audio-toggle').addEventListener('click',()=>{const ic=$('#audio-toggle span'),pl=ic.textContent.trim()=='play_arrow';if(pl){ic.textContent='pause';say(MN?MN[3].textContent.replace(/"/g,''):$$('#panel-dengar p').pop().textContent.replace(/"/g,''),()=>ic.textContent='play_arrow')}else{speechSynthesis.cancel();ic.textContent='play_arrow'}});
$('#mute').onclick=()=>{mute=!mute;$('#mute span').textContent=mute?'volume_off':'volume_up';if(mute)speechSynthesis.cancel()};
if(window.speechSynthesis)speechSynthesis.getVoices();
$('#vstyle').onclick=()=>{VI=(VI+1)%3;try{localStorage.setItem('advs',VI)}catch(e){}$('#vstyle b').textContent=VS[VI][0];say('Halo, aku Obi! Suaraku sekarang '+VS[VI][0])};$('#vstyle b').textContent=VS[VI][0];
render(location.hash.slice(1)||'splash');
