const PH=['images/foto1.jpg','images/foto2.jpg','images/foto3.jpg','images/foto4.jpg','images/foto5.jpg','images/foto6.jpg'];
const PWH="6aa45eb181544901af0a00d0f038e58fae36a8381655a997231fd079feecd92d";
const CATS=['Akad','Resepsi','Bareng Mempelai','Keluarga','Candid','Lainnya'];
const OC=['Sekar, anggun dalam beludru marun','Rendra, gagah berbusana adat','Saling membelakangi, saling menguatkan','Dua hati dalam balutan mawar merah','Setangkai anggrek dan senyum bahagia','Tatapan yang berbicara'];
const CHAL=['Selfie bareng mempelai','Foto keluarga besar','Gaya terbaik berbatik','Momen paling seru','Candid para tamu'];
const WCH=['Wilujeng nikah, mugia langgeng sareng bagja.','Semoga menjadi keluarga sakinah, mawaddah, warahmah.','Sing rukun, silih asih, silih asah, silih asuh.','Barakallahu lakuma wa baraka alaikuma wa jama\'a bainakuma fii khair.'];
const FIL={'Asli':'','Hangat':'sepia(.35) saturate(1.2) brightness(1.03)','Hitam putih':'grayscale(1)','Terang':'brightness(1.15) contrast(1.05)'};
const BG={home:3,kumpul:4,galeri:2,ucapan:5,admin:1};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const src=s=>(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(s||'')||/^images\/foto\d\.jpg$/.test(s||''))?s:'';
const fmt=t=>t?new Date(t).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}):'';
const vt=f=>{if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)return document.startViewTransition(f);f();return null};
const ls={get:k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const cap=async n=>{try{return window.claude?await claude.use(n):null}catch(e){return null}};
let dev=ls.get('dev');if(!dev){dev=Math.random().toString(36).slice(2,10);ls.set('dev',dev)}
const S={moments:[],wishes:[],likes:[],set:{moderation:true,open:true},admin:false,db:null,cat:'Semua',v:'home',at:'all',cur:[],li:0,files:[],fails:0,lock:0};

function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),3200)}
function arm(btn,fn,txt='Yakin?'){let on=0,old=btn.textContent;btn.onclick=e=>{e.stopPropagation();if(on){on=0;fn();return}on=1;btn.textContent=txt;setTimeout(()=>{on=0;btn.textContent=old},3000)}}

/* storage */
async function put(n,id,d){if(S.db)await S.db.doc(n+'/'+id).set(d);else{S[n]=S[n].filter(x=>x.id!==id).concat({...d,id});sched()}}
async function del(n,id){if(S.db)await S.db.doc(n+'/'+id).delete();else{S[n]=S[n].filter(x=>x.id!==id);sched()}}
const strip=({id,...r})=>r;
let rq=0;const sched=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;render()})};

/* nav & bg */
let bgi=0;function setBg(v){const l=$$('#bg i'),n=bgi^1,p=PH[BG[v]];if(l[bgi].dataset.p===p)return;l[n].style.backgroundImage=`url(${p})`;l[n].dataset.p=p;l[n].classList.add('on');l[bgi].classList.remove('on');bgi=n}
function go(v,skipHash){if(!BG[v]||v===S.v)return;vt(()=>{S.v=v;$$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.go===v));setBg(v);scrollTo(0,0)});if(!skipHash)try{location.hash=v}catch(e){}}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)go(g.dataset.go)});
addEventListener('hashchange',()=>go(location.hash.slice(1),1));

/* hero */
$('#slides').innerHTML=[3,2,4,5,0,1].map(i=>`<i style="background-image:url(${PH[i]})"></i>`).join('');
{const s=$$('#slides i');let k=0;s[0].classList.add('on');setInterval(()=>{s[k].classList.remove('on');k=(k+1)%s.length;s[k].classList.add('on')},5000)}
$('#strip').innerHTML=PH.map((p,i)=>`<img src="${p}" alt="${esc(OC[i])}" data-i="${i}">`).join('');
$('#strip').onclick=e=>{if(e.target.dataset.i!=null){S.cat='Foto Resmi';renderGallery();go('galeri')}};
for(let i=0;i<12;i++){const p=document.createElement('span');p.className='petal';p.style.cssText=`left:${Math.random()*100}%;animation-duration:${9+Math.random()*9}s;animation-delay:${-Math.random()*14}s`;document.body.append(p)}

/* gallery */
const lc=id=>S.likes.filter(l=>l.mid===id).length,liked=id=>S.likes.some(l=>l.mid===id&&l.dev===dev);
const items=()=>[...PH.map((img,i)=>({id:'o'+i,img,name:'Rendra & Sekar',cat:'Foto Resmi',caption:OC[i],off:1})),...S.moments.filter(m=>m.status==='approved').sort((a,b)=>b.ts-a.ts)];
function like(id){try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}liked(id)?del('likes',id+'_'+dev):put('likes',id+'_'+dev,{mid:id,dev})}
function renderGallery(){const all=items(),cs=['Semua','Foto Resmi',...CATS];
$('#chips').innerHTML=cs.map(c=>`<button class="chip${c===S.cat?' on':''}" data-c="${esc(c)}">${esc(c)} <i>${c==='Semua'?all.length:all.filter(x=>x.cat===c).length}</i></button>`).join('');
S.cur=S.cat==='Semua'?all:all.filter(x=>x.cat===S.cat);
$('#grid').innerHTML=S.cur.map(m=>`<figure class="ph" data-id="${esc(m.id)}"><img src="${src(m.img)}" alt="${esc(m.caption||m.cat)}" loading="lazy"><figcaption><b>${esc(m.name)}</b><span>${esc(m.cat)}</span></figcaption><button class="lk${liked(m.id)?' on':''}" data-lk="${esc(m.id)}">♥ ${lc(m.id)||''}</button></figure>`).join('')||'<p class="empty">Belum ada moment di kategori ini.</p>';
if($('#lb').classList.contains('on'))drawLb()}
$('#chips').onclick=e=>{const c=e.target.closest('.chip');if(c){S.cat=c.dataset.c;renderGallery()}};
$('#grid').onclick=e=>{const l=e.target.closest('.lk');if(l)return like(l.dataset.lk);const f=e.target.closest('.ph');if(f)openLb(f.dataset.id,f.querySelector('img'))};
$('#share').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Kenangan Rendra & Sekar',url:location.href.split('#')[0]});else{await navigator.clipboard.writeText(location.href.split('#')[0]);toast('Tautan disalin')}}catch(e){toast('Salin tautan dari bilah alamat')}};

/* lightbox */
const lb=$('#lb');let timer=0;
function drawLb(){const m=S.cur[S.li];if(!m)return;$('#lbi').src=src(m.img);$('#lbm').innerHTML=`<b>${esc(m.name)}</b><p>${esc(m.caption)}</p><small>${esc(m.cat)}${m.ts?' · '+fmt(m.ts):''}</small>`;
$('#lbc').innerHTML=`<button class="btn s o" data-x="p">‹</button><button class="btn s o" data-lk="${esc(m.id)}">${liked(m.id)?'♥':'♡'} ${lc(m.id)||'Suka'}</button><button class="btn s o" data-x="d">⬇ Simpan</button><button class="btn s o" data-x="s">${timer?'⏸':'▶'}</button><button class="btn s o" data-x="n">›</button><button class="btn s" data-x="c">Tutup</button>`}
function openLb(id,t){S.li=Math.max(0,S.cur.findIndex(x=>x.id===id));if(t)t.style.viewTransitionName='mo';vt(()=>{if(t)t.style.viewTransitionName='';lb.classList.add('on');drawLb();$('#lbi').style.viewTransitionName='mo'})}
function closeLb(){stopShow();const m=S.cur[S.li],th=m&&$(`.ph[data-id="${CSS.escape(m.id)}"] img`);const tr=vt(()=>{$('#lbi').style.viewTransitionName='';if(th)th.style.viewTransitionName='mo';lb.classList.remove('on')});const f=()=>{if(th)th.style.viewTransitionName=''};tr?tr.finished.finally(f):f()}
const step=d=>{S.li=(S.li+d+S.cur.length)%S.cur.length;drawLb()};
function stopShow(){clearInterval(timer);timer=0}
function toggleShow(){if(timer){stopShow()}else{if(!lb.classList.contains('on')){if(!S.cur.length)return;S.li=0;vt(()=>{lb.classList.add('on');drawLb()})}timer=setInterval(()=>step(1),3500)}drawLb()}
$('#show').onclick=toggleShow;
lb.onclick=async e=>{const b=e.target.closest('button'),m=S.cur[S.li];if(!b){if(e.target===lb)closeLb();return}if(b.dataset.lk)return like(b.dataset.lk);const x=b.dataset.x;if(x==='p')step(-1);if(x==='n')step(1);if(x==='c')closeLb();if(x==='s')toggleShow();if(x==='d')dl(m)};
addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
{let x0=0,y0=0;lb.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});lb.addEventListener('touchend',e=>{if(e.target.closest('button'))return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);else if(dy>90&&dy>Math.abs(dx)*1.5)closeLb()},{passive:true});$('#lbi').ondblclick=()=>{const m=S.cur[S.li];if(m)like(m.id)}}
async function dl(m){const d=await cap('downloads');if(!d)return toast('Tekan lama pada foto untuk menyimpan');try{const s=src(m.img);let bl;if(s.startsWith('data:')){const b=atob(s.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);bl=new Blob([u],{type:'image/jpeg'})}else bl=await(await fetch(s)).blob();await d.save({filename:'kenangan-rendra-sekar-'+m.id+'.jpg',data:bl});toast('Foto tersimpan 🌸')}catch(e){toast('Penyimpanan dibatalkan')}}

/* upload */
$('#uc').innerHTML=CATS.map(c=>`<option>${c}</option>`).join('');
$('#chal').innerHTML='<small style="width:100%">Tantangan foto:</small>'+CHAL.map(c=>`<button type="button" class="chip">${c}</button>`).join('');
$('#chal').onclick=e=>{if(e.target.classList.contains('chip'))$('#ucap').value=e.target.textContent};
$('#un').value=ls.get('name');$('#wn').value=ls.get('name');
async function shrink(f){const bm=await createImageBitmap(f);let w=1000,q=.72,o;for(let i=0;i<5;i++){const s=Math.min(1,w/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);o=c.toDataURL('image/jpeg',q);if(o.length<175000)return o;w*=.8;q-=.07}return o}
function prev(){$('#pv').innerHTML=S.files.map((f,i)=>`<div><img src="${f}" alt=""><button type="button" data-i="${i}" aria-label="Hapus">×</button></div>`).join('')}
$('#pv').onclick=e=>{const b=e.target.closest('button');if(b){S.files.splice(+b.dataset.i,1);prev()}};
$('#file').onchange=$('#cam').onchange=async e=>{const fs=[...e.target.files].filter(f=>f.type.startsWith('image/')).slice(0,6-S.files.length);e.target.value='';if(!fs.length)return;$('#send').disabled=true;try{for(const f of fs)S.files.push(await shrink(f))}catch(x){toast('Foto tidak bisa dibaca')}$('#send').disabled=false;prev()};
$('#send').onclick=async()=>{const name=$('#un').value.trim();if(!S.set.open)return toast('Pengumpulan sedang ditutup');if(!name)return toast('Isi nama Anda dulu ya');if(!S.files.length)return toast('Pilih minimal satu foto');
$('#send').disabled=true;try{ls.set('name',name);for(const img of S.files){await put('moments','m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),{name,cat:$('#uc').value,caption:$('#ucap').value.trim(),img,ts:Date.now(),status:'approved',dev})}
const n=S.files.length;S.files=[];prev();$('#ucap').value='';toast(`${n} foto sudah tayang 🌸`)}catch(e){toast('Gagal mengirim, coba lagi')}$('#send').disabled=false};
function renderMine(){const m=S.moments.filter(x=>x.dev===dev).sort((a,b)=>b.ts-a.ts);$('#mine').innerHTML=m.map(x=>`<figure class="ph" style="cursor:default"><img src="${src(x.img)}" alt=""><figcaption><b>${x.status==='approved'?'Sudah tayang':'Menunggu persetujuan'}</b><span>${esc(x.cat)}</span></figcaption></figure>`).join('')||'<p class="empty">Belum ada kiriman dari perangkat ini.</p>';$('#closed').hidden=S.set.open}

/* wishes */
$('#wch').innerHTML=WCH.map(c=>`<button type="button" class="chip">${esc(c)}</button>`).join('');
$('#wch').onclick=e=>{if(e.target.classList.contains('chip'))$('#wm').value=e.target.textContent};
$('#wsend').onclick=async()=>{const name=$('#wn').value.trim(),msg=$('#wm').value.trim();if(!name||!msg)return toast('Lengkapi nama dan ucapan');$('#wsend').disabled=true;try{ls.set('name',name);await put('wishes','w'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),{name,rel:$('#wr').value.trim(),msg,ts:Date.now(),dev});$('#wm').value='';toast('Hatur nuhun atas doanya 💌')}catch(e){toast('Gagal mengirim')}$('#wsend').disabled=false};
function renderWishes(){$('#wall').innerHTML=[...S.wishes].sort((a,b)=>b.ts-a.ts).map(w=>`<div class="card"><h3>${esc(w.name)}</h3><small>${esc(w.rel)}${w.rel?' · ':''}${fmt(w.ts)}</small><p>${esc(w.msg)}</p></div>`).join('')||'<p class="empty">Jadilah yang pertama memberi ucapan.</p>'}

/* stats */
function renderStats(){const ap=S.moments.filter(m=>m.status==='approved');$('#s1').textContent=ap.length;$('#s2').textContent=S.wishes.length;$('#s3').textContent=new Set([...S.moments,...S.wishes].map(x=>(x.name||'').trim().toLowerCase())).size}

/* admin */
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function login(){if(Date.now()<S.lock)return $('#aerr').textContent='Terlalu banyak percobaan. Tunggu sebentar.';let ok=false;try{ok=await sha($('#ap').value)===PWH}catch(e){}
if(ok){S.admin=true;S.fails=0;$('#ap').value='';$('#aerr').textContent='';renderAdmin()}else{S.fails++;if(S.fails>=5){S.lock=Date.now()+30000;S.fails=0}$('#aerr').textContent='Kata sandi salah.'}}
$('#ago').onclick=login;$('#ap').onkeydown=e=>{if(e.key==='Enter')login()};
$('#aout').onclick=()=>{S.admin=false;renderAdmin();go('home')};
$('#atabs').onclick=e=>{const b=e.target.closest('button');if(b){S.at=b.dataset.t;renderAdmin()}};
const row=m=>`<div class="row" data-id="${esc(m.id)}"><img src="${src(m.img)}" alt=""><div><b>${esc(m.name)}</b> <small>perangkat #${esc(m.dev)}</small> <span class="badge">${m.status==='approved'?'Tayang':'Menunggu'}</span><br><small>${esc(m.cat)} · ${fmt(m.ts)}</small><p>${esc(m.caption)}</p></div><div class="ac"><button class="btn s o d" data-a="rm">Hapus foto</button></div></div>`;
function renderAdmin(){$('#alogin').hidden=S.admin;$('#apanel').hidden=!S.admin;if(!S.admin)return;
const pe=S.moments.filter(m=>m.status!=='approved').sort((a,b)=>a.ts-b.ts),ap=S.moments.filter(m=>m.status==='approved').sort((a,b)=>b.ts-a.ts);
const T={all:`Foto (${ap.length})`,wsh:`Ucapan (${S.wishes.length})`,who:'Kontributor',set:'Pengaturan'};
$('#atabs').innerHTML=Object.entries(T).map(([k,v])=>`<button class="chip${k===S.at?' on':''}" style="color:var(--pi)" data-t="${k}">${v}</button>`).join('');
const b=$('#abody');let h='';
if(S.at==='mod')h=pe.map(row).join('')||'<p class="empty">Tidak ada foto yang menunggu.</p>';
if(S.at==='all')h=ap.map(row).join('')||'<p class="empty">Belum ada foto tamu.</p>';
if(S.at==='wsh')h=[...S.wishes].sort((a,b)=>b.ts-a.ts).map(w=>`<div class="row" data-w="${esc(w.id)}" style="grid-template-columns:1fr"><div><b>${esc(w.name)}</b> <small>${esc(w.rel)} · perangkat #${esc(w.dev)} · ${fmt(w.ts)}</small><p>${esc(w.msg)}</p></div><div class="ac"><button class="btn s o d" data-a="rw">Hapus ucapan</button></div></div>`).join('')||'<p class="empty">Belum ada ucapan.</p>';
if(S.at==='who'){const k={};const add=(x,t)=>{const id=(x.name||'?').trim().toLowerCase()+'|'+x.dev;const o=k[id]||(k[id]={n:x.name,d:x.dev,p:0,a:0,w:0,t:0});if(t==='w')o.w++;else{o.p++;if(x.status==='approved')o.a++}o.t=Math.max(o.t,x.ts||0)};S.moments.forEach(x=>add(x,'m'));S.wishes.forEach(x=>add(x,'w'));
h='<table><tr><th>Nama</th><th>Foto</th><th>Ucapan</th><th>Terakhir</th></tr>'+Object.values(k).sort((a,b)=>b.t-a.t).map(o=>`<tr><td>${esc(o.n)}<br><small>#${esc(o.d)}</small></td><td>${o.a}/${o.p}</td><td>${o.w}</td><td><small>${fmt(o.t)}</small></td></tr>`).join('')+'</table><p><small>Foto: tayang/terkirim. Nama diisi sendiri oleh tamu; kode perangkat membantu mengenali pengirim yang sama.</small></p>'}
if(S.at==='set')h=`<div class="sw"><span><b>Pengumpulan foto dibuka</b><br><small>Matikan untuk menutup unggahan</small></span><input type="checkbox" id="sopen" ${S.set.open?'checked':''}></div>`;
b.innerHTML=h}
$('#abody').onclick=async e=>{const bt=e.target.closest('[data-a]');if(!bt)return;const r=bt.closest('.row'),a=bt.dataset.a;if(a==='rw'){if(!bt.dataset.s){bt.dataset.s=1;bt.textContent='Yakin hapus?';setTimeout(()=>{bt.dataset.s='';bt.textContent='Hapus ucapan'},3000);return}return del('wishes',r.dataset.w)}
const m=S.moments.find(x=>x.id===r.dataset.id);if(!m)return;if(a==='ok')return put('moments',m.id,{...strip(m),status:'approved'});if(a==='ed')return openEd(m);
if(a==='rm'){if(!bt.dataset.s){bt.dataset.s=1;const o=bt.textContent;bt.textContent='Yakin?';setTimeout(()=>{bt.dataset.s='';bt.textContent=o},3000);return}del('moments',m.id)}};
$('#abody').onchange=async e=>{const n={moderation:$('#smod')?.checked??S.set.moderation,open:$('#sopen')?.checked??S.set.open};S.set=n;if(S.db)await S.db.doc('settings/main').set(n);sched()};

/* editor */
let E=null;
$('#edk').innerHTML=CATS.map(c=>`<option>${c}</option>`).join('');$('#edf').innerHTML=Object.keys(FIL).map(c=>`<option>${c}</option>`).join('');
const edv=()=>{const i=$('#edi');i.style.transform=`rotate(${E.rot}deg)`;i.style.filter=FIL[$('#edf').value]||''};
function openEd(m){E={m,rot:0};$('#edi').src=src(m.img);$('#edc').value=m.caption||'';$('#edk').value=m.cat;$('#edf').value='Asli';edv();$('#ed').classList.add('on')}
$('#rl').onclick=()=>{E.rot-=90;edv()};$('#rr').onclick=()=>{E.rot+=90;edv()};$('#edf').onchange=edv;$('#edx').onclick=()=>$('#ed').classList.remove('on');
$('#eds').onclick=async()=>{const m=E.m,f=FIL[$('#edf').value],rot=((E.rot%360)+360)%360;let img=m.img;
try{if(rot||f){const im=new Image();im.src=m.img;await im.decode();const sw=rot%180!==0,c=document.createElement('canvas');c.width=sw?im.height:im.width;c.height=sw?im.width:im.height;const x=c.getContext('2d');if(f)x.filter=f;x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/180);x.drawImage(im,-im.width/2,-im.height/2);img=c.toDataURL('image/jpeg',.72)}
await put('moments',m.id,{...strip(m),img,caption:$('#edc').value.trim(),cat:$('#edk').value});$('#ed').classList.remove('on');toast('Perubahan disimpan')}catch(e){toast('Gagal menyimpan perubahan')}};

function render(){renderStats();renderGallery();renderMine();renderWishes();renderAdmin()}

/* boot */
render();setBg('home');if(BG[location.hash.slice(1)])go(location.hash.slice(1),1);
(async()=>{const db=await Promise.race([cap('db'),new Promise(r=>setTimeout(()=>r(null),10000))]);if(!db){$('#local').hidden=false;return}
S.db=db;['moments','wishes','likes'].forEach(n=>db.collection(n).onSnapshot(s=>{S[n]=s.docs.map(d=>({...d.data(),id:d.id,status:'approved'}));sched()},()=>toast('Gagal memuat '+n)));
db.doc('settings/main').onSnapshot(s=>{if(s.exists)S.set={...S.set,...s.data()};sched()})})();
