// Tambahan (dimuat setelah app.js): avatar, keluar/pemain baru, bintang gabungan, audio, animasi
(()=>{
S.avatar=S.avatar||'obi';['mat','gm','q','sp','sh','ul'].forEach(k=>S[k]=S[k]||{});
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sty=document.createElement('style');sty.textContent=`
.scr:not(.hidden){animation:adIn .35s ease both}
@keyframes adIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
button:not(:disabled):active,.opt:active{transform:scale(.97)}
.scr:not(.hidden) img[data-i=obi]{animation:adFloat 3.2s ease-in-out infinite}
@keyframes adFloat{50%{transform:translateY(-4px)}}
.ad-pop{animation:adPop .5s cubic-bezier(.3,1.6,.5,1) both}
@keyframes adPop{from{transform:scale(0) rotate(-40deg)}to{transform:none}}
.ad-cf{position:fixed;inset:0;pointer-events:none;z-index:90;overflow:hidden}
.ad-cf i{position:absolute;top:-14px;width:8px;height:14px;border-radius:2px;animation:adFall linear forwards}
@keyframes adFall{to{transform:translate(var(--dx),105vh) rotate(720deg)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
document.head.append(sty);

/* ---- konfeti ---- */
function confetti(){if(rm)return;const b=document.createElement('div');b.className='ad-cf';const cs=['#F0B429','#1F6B4F','#B45309','#00577E','#BA1A1A'];
 for(let i=0;i<46;i++){const p=document.createElement('i');p.style.cssText=`left:${Math.random()*100}%;background:${cs[i%5]};animation-delay:${Math.random()*.4}s;animation-duration:${1.6+Math.random()*1.2}s;--dx:${(Math.random()-.5)*160}px`;b.append(p)}
 document.body.append(b);setTimeout(()=>b.remove(),3300)}

/* ---- audio ---- */
const ctx=()=>{ac=ac||new(window.AudioContext||webkitAudioContext)();if(ac.state=='suspended')ac.resume();return ac};
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function note(f,d,t=0,ty='sine',v=.1,a=.008,dest){if(mute)return;try{const c=ctx(),o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3000;o.type=ty;o.frequency.value=f;o.connect(lp);lp.connect(g);g.connect(dest||c.destination);
 const s=c.currentTime+t;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+a);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.start(s);o.stop(s+d+.05)}catch(e){}}
sfx.tap=()=>{note(880,.08,0,'sine',.08,.004);note(1320,.05,.02,'sine',.03,.004)};
sfx.ok=()=>{[523,659,784,1047].forEach((f,i)=>{note(f,.28,i*.08,'sine',.09);note(f*2,.18,i*.08,'triangle',.025)});vib(12)};
sfx.no=()=>{[330,262].forEach((f,i)=>note(f,.3,i*.14,'triangle',.09));vib([30,40,30])};
sfx.star=()=>[988,1319,1568].forEach((f,i)=>note(f,.3,i*.07,'sine',.07));
sfx.win=()=>{[523,659,784,1047,1319].forEach((f,i)=>note(f,.45,i*.1,'sine',.09));confetti()};

let mus=(localStorage.getItem('adm')||'1')=='1',mg,mt,bar=0;const CH=[[262,330,392],[220,262,330],[175,220,262],[196,247,294]];
function mplay(){if(mt||mute||!mus)return;const c=ctx();if(!mg){mg=c.createGain();mg.gain.value=.55;mg.connect(c.destination)}
 const lp=()=>{const ch=CH[bar++%4];[0,1,2,1,2,1,0,2].forEach((n,i)=>note(ch[n]*(i%4==3?2:1),.9,i*.3,'triangle',.03,.05,mg));note(ch[0]/2,2,0,'sine',.04,.1,mg)};lp();mt=setInterval(lp,2400)}
const mstop=()=>{clearInterval(mt);mt=0};
const duck=on=>{if(mg)mg.gain.setTargetAtTime(on?.12:.55,ac.currentTime,.2)};
const sy=say;say=function(t,end){if(mute||!window.speechSynthesis)return sy(t,end);duck(1);clearTimeout(say._t);say._t=setTimeout(()=>duck(0),9000);return sy(t,()=>{duck(0);end&&end()})};
addEventListener('hashchange',()=>duck(0));
const mb=document.createElement('button');mb.id='ad-mus';mb.type='button';mb.setAttribute('aria-label','Musik latar');
mb.className='fixed right-3 bottom-24 z-40 w-11 h-11 rounded-full bg-light-primary text-light-on-primary shadow-lg flex items-center justify-center';
const mic=()=>mb.innerHTML=`<span class="material-symbols-outlined" aria-hidden="true">${mus&&!mute?'music_note':'music_off'}</span>`;mic();
mb.onclick=()=>{mus=!mus;try{localStorage.setItem('adm',mus?'1':'0')}catch(e){}mus?mplay():mstop();mic()};document.body.append(mb);
$('#mute').addEventListener('click',()=>{mute?mstop():mplay();mic()});
addEventListener('pointerdown',()=>mplay(),{once:true});

/* ---- bintang: materi + game + kuis ---- */
const GM={'kasus-bima':1,sandi:2,detektif:3,mw:3,bagikan:4,'kasus-dimas':5};
const sOf=m=>{const q=S.q[m]||0;return Math.max(S.st[m]||0,q>=90?3:q>=60?2:q>0?1:0)};
function upd(m){const n=sOf(m),p=S.sp[m]||0;if(n>p){S.sp[m]=n;save();setTimeout(()=>{toast('⭐ Misi '+m+': '+n+'/3 bintang');sfx.star()},400)}if(n>=3&&p<3)confetti();return n}
const g1=G.once;G.once=function(k,x){const m=GM[k];if(m){S.gm[m]=1;save();upd(m)}return g1.call(G,k,x)};
const fin=finish;finish=function(){const ev=S.mode=='eval',m=S.m;fin();if(ev)return;S.q[m]=Math.max(S.q[m]||0,R.qs);const n=upd(m);R.qst=n;
 if(n)S.st[m]=Math.max(S.st[m]||0,n);else delete S.st[m];save();if(n&&m<6&&!S.ul[m]){S.ul[m]=1;save();setTimeout(()=>toast('🔓 Misi '+(m+1)+' terbuka!'),1900)}
 const h=$('#s-hasil-kuis [aria-label$="diraih"]');if(h){h.setAttribute('aria-label',n+' dari 3 bintang diraih');[...h.children].forEach((s,i)=>s.style.opacity=i<n?1:.25)}};
function fixPeta(){const ac=act();$$('#s-peta-misi article').forEach((a,i)=>{const n=i+1,c=sOf(n),e=a.querySelector('[aria-label]'),lk=!!(ac&&n>ac&&!S.st[n]);
 a.dataset.lock=lk?1:'';a.classList.toggle('opacity-60',lk);a.classList.toggle('grayscale',lk);if(lk)a.querySelector('span').textContent='🔒 Terkunci';
 if(e&&P){e.setAttribute('aria-label',c+' dari 3 bintang');const old=S.sh[n]||0;
  [...e.children].forEach((x,j)=>{x.className=j<c?P.sf:P.se;x.classList.remove('ad-pop');x.style.animationDelay='';x.style.fontVariationSettings=`'FILL' ${j<c?1:0}`;
   x.style.color=j<c?'#F0B429':(n==ac?'rgba(255,255,255,.45)':'#BFC9C2');if(j<c&&j>=old&&!rm){x.classList.add('ad-pop');x.style.animationDelay=(.5+(j-old)*.25)+'s'}});
  S.sh[n]=c;save()}})}
document.addEventListener('click',e=>{if(e.target.closest('#s-peta-misi article[data-lock="1"] button')){e.stopPropagation();e.preventDefault();toast('🔒 Selesaikan Misi '+act()+' dulu ya!');sfx.no()}},true);

/* ---- avatar ---- */
const AV=[['obi','Obi'],['avNat','Cewek'],['avDim','Cowok']];
function pick(){let w=$('#av-pick');if(!w){$('#s-masuk input[type=checkbox]').closest('label').insertAdjacentHTML('beforebegin',
 `<div class="flex flex-col gap-1.5"><span class="font-label text-label-md text-light-on-surface">Pilih avatar</span><div id="av-pick" class="flex gap-4">${AV.map(([k,n])=>`<button type="button" data-av="${k}" class="flex flex-col items-center gap-1"><img alt="${n}" src="${IMG[k]}" class="w-16 h-16 rounded-full object-cover border-4"><span class="font-label text-label-sm text-light-on-surface">${n}</span></button>`).join('')}</div></div>`);
 w=$('#av-pick');w.onclick=e=>{const b=e.target.closest('[data-av]');if(b){S.avatar=b.dataset.av;save();pick()}}}
 $$('[data-av]',w).forEach(b=>b.querySelector('img').className='w-16 h-16 rounded-full object-cover border-4 '+(b.dataset.av==S.avatar?'border-accent ring-2 ring-light-primary':'border-light-outline-variant opacity-70'))}
const rl=renderLB;renderLB=async function(){const k=IMG.avNat;IMG.avNat=IMG[S.avatar]||IMG.obi;try{await rl()}finally{IMG.avNat=k}};

/* ---- keluar / pemain baru ---- */
function dlg(t,m,bs){const d=document.createElement('div');d.className='fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-5';
 d.innerHTML=`<div class="bg-light-surface-container-lowest rounded-2xl p-5 w-full max-w-sm flex flex-col gap-3 shadow-xl"><h2 class="font-headline text-title-lg text-light-on-surface">${t}</h2><p class="text-body-md text-light-on-surface-variant">${m}</p></div>`;
 bs.forEach(([l,c,f])=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.className='w-full px-5 py-3 rounded-xl font-label text-label-lg '+c;b.onclick=()=>{d.remove();f&&f()};d.firstChild.append(b)});
 d.onclick=e=>{if(e.target==d)d.remove()};document.body.append(d)}
function out(){if($('#ad-out'))return;$('#s-beranda main > section').insertAdjacentHTML('afterend',
 `<div class="flex justify-end"><button id="ad-out" type="button" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md"><span class="material-symbols-outlined text-title-md" aria-hidden="true">logout</span>Keluar</button></div>`);
 $('#ad-out').onclick=()=>dlg('Keluar dari akun?','Progresmu bisa disimpan di perangkat ini, atau dihapus supaya pemain berikutnya mulai dari nol.',[
  ['Keluar & simpan progres','bg-light-primary text-light-on-primary',()=>{window.adLogout&&window.adLogout()||go('splash')}],
  ['Pemain baru (hapus progres)','bg-light-error text-light-on-error',()=>{try{localStorage.removeItem('ad2');localStorage.removeItem('adses')}catch(e){}history.replaceState(null,'',location.pathname+location.search+'#splash');location.reload()}],
  ['Batal','border-2 border-light-outline-variant text-light-on-surface']])}

/* ---- kait navigasi ---- */
const post=id=>{if(id=='materi'){S.mat[S.m]=1;save();G.once('mat'+S.m,15);upd(S.m)}if(id=='masuk')pick();if(id=='beranda')out();if(id=='peta-misi')fixPeta();
 if((id=='hasil-kuis'&&R.qst>=2)||(id=='hasil-evaluasi'&&S.ev>=70))confetti()};
const rd=render;render=function(id){rd(id);post(id)};
post(location.hash.slice(1));
})();
