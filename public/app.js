const $=id=>document.getElementById(id),Q=s=>[...document.querySelectorAll(s)];
const KEY='badanAdhocSarolangun',CAT=['PPK','PPS','KPPS','Pantarlih'],JK=['Laki-laki','Perempuan'],ST=['Aktif','PAW','Berhenti','Tidak Aktif'];
const F=['nama','ttl','jk','kategori','jabatan','kecamatan','desa','tps','periode','status','hp'];
const REQ=f=>f!=='hp'&&f!=='tps';
const H=['Nama','Tempat & Tanggal Lahir','Jenis Kelamin','Kategori','Jabatan','Kecamatan','Desa/Kelurahan','TPS','Periode','Status','Nomor HP'];
const titles={dashboard:'Dashboard',anggota:'Data Anggota',impor:'Impor Data Massal',paw:'Pengelolaan PAW',rekap:'Rekapitulasi',grafik:'Grafik & Analitik',arsip:'Arsip SK',wilayah:'Data Wilayah',periode:'Periode Pemilihan',pengguna:'Pengguna & Hak Akses'};
let data=[],showDup=false;
async function api(method,query='',body){const r=await fetch('/api/data'+query,{method,headers:body?{'Content-Type':'application/json'}:{},body:body&&JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Server error '+r.status);return j}
async function load(){const all=[];let page;do{page=await api('GET','?after='+(all.at(-1)?.id||0));all.push(...page)}while(page.length===5000);data=all.map(r=>({...r.data,id:r.id}));render()}
async function change(work){try{await work();await load();return true}catch(e){alert('Gagal: '+e.message);await load().catch(()=>{});return false}}
const add=list=>change(async()=>{for(let i=0;i<list.length;i+=1000)await api('POST','',list.slice(i,i+1000))});
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=n=>n.toLocaleString('id-ID'),uniq=k=>[...new Set(data.map(d=>d[k]))].sort();
const count=(a,k,v)=>a.filter(d=>d[k]===v).length,active=()=>data.filter(d=>d.status==='Aktif');
const tag=s=>`<span class="tag ${s==='Aktif'?'':'warn'}">${s}</span>`;
function table(id,head,rows){$(id).innerHTML='<tr>'+head.map(h=>`<th>${h}</th>`).join('')+'</tr>'+(rows.length?rows.join(''):`<tr><td colspan="${head.length}" class="hint">Belum ada data.</td></tr>`)}
const row=c=>'<tr>'+c.map(x=>`<td>${x}</td>`).join('')+'</tr>';
function options(id,values){const s=$(id),v=s.value,all=s.options[0].text;s.innerHTML=`<option value="">${esc(all)}</option>`+values.map(x=>`<option>${esc(x)}</option>`).join('');s.value=values.includes(v)?v:''}
function go(id){Q('.page').forEach(p=>p.classList.toggle('active',p.id===id));Q('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.p===id));$('crumb').textContent=titles[id];$('side').classList.remove('open')}
function bars(el,L,V){const max=Math.max(1,...V);el.innerHTML=L.map((l,i)=>`<div class="barcol"><div class="bar" style="height:${Math.max(4,V[i]/max*150)}px"><em>${num(V[i])}</em></div><div class="barlabel">${esc(l)}</div></div>`).join('')}
const picked=new Set();
const pkey=d=>[d.nama,d.ttl,d.periode].map(x=>String(x||'').toLowerCase()).join('|');
function dups(){const m={};data.forEach((d,i)=>(m[pkey(d)]=m[pkey(d)]||[]).push(i));return Object.values(m).filter(g=>g.length>1)}
function desaOpts(sel,area){options(sel,[...new Set(data.filter(d=>!$(area).value||d.kecamatan===$(area).value).map(d=>d.desa))].sort())}
function dupView(){const g=dups();$('dupbtn').textContent='Cek Data Ganda ('+g.length+')';$('dupwrap').hidden=!showDup;if(showDup)table('tdup',['NAMA','TTL','KATEGORI','KECAMATAN','DESA/KELURAHAN','TPS','PERIODE','STATUS','AKSI'],g.flat().map(i=>{const d=data[i];return row([esc(d.nama),esc(d.ttl),d.kategori,esc(d.kecamatan),esc(d.desa),esc(d.tps),esc(d.periode),tag(d.status),`<button class="btn" data-del="${i}">Hapus</button>`])}))}
function info(){$('selinfo').textContent=picked.size+' dipilih';const b=Q('[data-pick]'),a=$('all');if(a){a.checked=b.length>0&&b.every(x=>x.checked)}}
function members(){const q=$('q').value.toLowerCase(),k=$('fcat').value,w=$('farea').value,s=$('fstat').value,x=$('fdesa').value;
table('members',['<input type="checkbox" id="all" aria-label="Pilih semua">','NAMA','JENIS KELAMIN','KATEGORI','KECAMATAN','DESA/KELURAHAN','TPS','JABATAN','PERIODE','STATUS','AKSI'],
data.map((d,i)=>(d.nama.toLowerCase().includes(q)&&(!k||d.kategori===k)&&(!w||d.kecamatan===w)&&(!s||d.status===s)&&(!x||d.desa===x))?row([`<input type="checkbox" data-pick="${d.id}" ${picked.has(d.id)?'checked':''} aria-label="Pilih">`,...['nama','jk','kategori','kecamatan','desa','tps','jabatan','periode'].map(f=>esc(d[f])),tag(d.status),`<button class="btn" data-del="${i}">Hapus</button>`]):'').filter(Boolean));info()}
function recap(){const p=$('rper').value,w=$('rarea').value,x=$('rdesa').value,k=$('rcat').value,a=active().filter(d=>(!p||d.periode===p)&&(!w||d.kecamatan===w)&&(!x||d.desa===x)&&(!k||d.kategori===k));
const g=l=>[num(count(l,'jk',JK[0])),num(count(l,'jk',JK[1])),num(l.length)];
table('tgender',['KATEGORI','LAKI-LAKI','PEREMPUAN','TOTAL AKTIF'],[...CAT.map(c=>row([c,...g(a.filter(d=>d.kategori===c))])),row(['<b>TOTAL</b>',...g(a)])]);
table('tarea',['KECAMATAN',...CAT.map(c=>c.toUpperCase()),'TOTAL'],[...new Set(a.map(d=>d.kecamatan))].sort().map(x=>{const l=a.filter(d=>d.kecamatan===x);return row([esc(x),...CAT.map(c=>num(count(l,'kategori',c))),num(l.length)])}))}
function draw(){const m=$('metric').value,p=$('period').value,w=$('area').value,all=data.filter(d=>(!p||d.periode===p)&&(!w||d.kecamatan===w));
const a=(m==='status'||m==='period')?all:all.filter(d=>d.status==='Aktif');
const [key,L,T]={gender:['jk',JK,'jenis kelamin'],category:['kategori',CAT,'kategori'],region:['kecamatan',uniq('kecamatan'),'kecamatan'],period:['periode',uniq('periode'),'periode'],status:['status',ST,'status']}[m];
const V=L.map(x=>count(a,key,x)),sum=V.reduce((x,y)=>x+y,0),el=$('dynamic');$('charttitle').textContent='Anggota berdasarkan '+T;
if(!sum){el.innerHTML='<p class="hint">Belum ada data.</p>';return}
if($('kind').value==='bar')return bars(el,L,V);
const C=['#7b1e2b','#d7a0aa','#a44756','#d9a441','#4f7c8a','#6b8f5e','#8a6d9e','#999999','#c46f3d','#3f4a6b','#b5b06a'];let at=0;
const stops=V.map((v,i)=>`${C[i%C.length]} ${at}% ${at+=v/sum*100}%`);
el.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;gap:28px;width:100%"><div style="width:165px;height:165px;border-radius:50%;background:conic-gradient(${stops})"></div><div style="max-height:180px;overflow:auto">${L.map((x,i)=>`<div style="margin:4px 0"><b style="color:${C[i%C.length]}">●</b> ${esc(x)}: ${num(V[i])} (${(V[i]/sum*100).toFixed(1)}%)</div>`).join('')}</div></div>`}
function render(){const a=active(),kp=count(a,'kategori','KPPS')+count(a,'kategori','Pantarlih');
[a.length,count(a,'kategori','PPK'),count(a,'kategori','PPS'),kp].forEach((v,i)=>Q('#dashboard .num')[i].textContent=num(v));
bars($('dashbars'),CAT,CAT.map(c=>count(a,'kategori',c)));
Q('.gline').forEach((l,i)=>{const n=count(a,'jk',JK[i]);l.querySelector('.fill').style.width=(a.length?n/a.length*100:0)+'%';l.lastElementChild.textContent=num(n)});
table('latest',['NAMA','KATEGORI','KECAMATAN','PERIODE','STATUS'],data.slice(-5).reverse().map(d=>row([esc(d.nama),d.kategori,esc(d.kecamatan),esc(d.periode),tag(d.status)])));
['farea','rarea','area'].forEach(i=>options(i,uniq('kecamatan')));['rper','period','xper'].forEach(i=>options(i,uniq('periode')));desaOpts('fdesa','farea');desaOpts('rdesa','rarea');dupView();
table('tpaw',['ANGGOTA','KATEGORI','WILAYAH','PERIODE','STATUS'],data.filter(d=>d.status==='PAW').map(d=>row([esc(d.nama),d.kategori,esc(d.kecamatan),esc(d.periode),tag(d.status)])));
table('twil',['KECAMATAN','DESA/KELURAHAN'],[...new Set(data.map(d=>row([esc(d.kecamatan),esc(d.desa)])))].sort());
table('tper',['NAMA PERIODE','JUMLAH DATA','AKSI'],uniq('periode').map(p=>row([esc(p),num(count(data,'periode',p)),`<button class="btn" data-per="${esc(p)}">Ekspor</button>`])));
members();recap();draw()}
const pick=(list,v)=>list.find(x=>x.toLowerCase()===v.toLowerCase());
function clean(o){F.forEach(f=>o[f]=String(o[f]??'').trim().replace(/^'/,''));o.jk=pick(JK,({l:JK[0],p:JK[1]})[o.jk.toLowerCase()]||o.jk);o.kategori=pick(CAT,o.kategori);o.status=pick(ST,o.status);return F.every(f=>!REQ(f)||o[f])&&(o.kategori!=='KPPS'||o.tps)?o:null}
const sig=d=>[...['nama','ttl','kategori','kecamatan','desa','periode'],...(d.tps?['tps']:[])].map(f=>String(d[f]).toLowerCase()).join('|');
function parseCSV(t){t=t.replace(/^\uFEFF/,'');const first=t.split('\n')[0],sep=first.split(';').length>first.split(',').length?';':',';const out=[[]];let c='',q=false;
for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+=x;i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===sep){out.at(-1).push(c);c=''}else if(x==='\n'){out.at(-1).push(c);out.push([]);c=''}else if(x!=='\r')c+=x}
out.at(-1).push(c);return out}
$('file').onchange=async e=>{const file=e.target.files[0],msg=$('filename');if(!file)return;try{
let rows;if(/\.xlsx$/i.test(file.name))rows=await readXlsxFile(file);else if(/\.csv$/i.test(file.name))rows=parseCSV(await file.text());else throw new Error('Gunakan .xlsx atau .csv (file .xls simpan ulang sebagai .xlsx).');
const head=(rows.shift()||[]).map(x=>String(x??'').trim().toLowerCase()),idx=H.map(h=>head.indexOf(h.toLowerCase()));
const miss=H.filter((h,i)=>REQ(F[i])&&idx[i]<0);if(miss.length)throw new Error('Kolom tidak ditemukan: '+miss.join(', '));
const seen=new Set(data.map(sig)),seenP=new Set(data.map(pkey)),ok=[],bad=[],dupL=[];let dup=0,sim=0;
rows.forEach((r,n)=>{if(!r.some(v=>v!==null&&v!==''))return;const o={};F.forEach((f,i)=>{let v=r[idx[i]];if(v instanceof Date)v=v.toISOString().slice(0,10).split('-').reverse().join('-');o[f]=v});
const d=clean(o);if(!d)bad.push(n+2);else if(seen.has(sig(d))){dup++;dupL.push(d.nama+' (baris '+(n+2)+')')}else{if(seenP.has(pkey(d)))sim++;seenP.add(pkey(d));seen.add(sig(d));ok.push(d)}});
const info=`${ok.length} baris valid, ${dup} ganda dilewati, ${bad.length} bermasalah${bad.length?' (baris '+bad.slice(0,15).join(', ')+(bad.length>15?', ...':'')+'). Pastikan kolom wajib terisi (KPPS wajib TPS)':''}.`+(dupL.length?`\nGanda dilewati: ${dupL.slice(0,8).join(', ')}${dupL.length>8?', ...':''}.`:'')+(sim?`\n${sim} data punya nama, tanggal lahir, dan periode yang sama dengan data lain. Periksa di Cek Data Ganda.`:'');msg.style.whiteSpace='pre-line';
msg.textContent=info;if(ok.length&&confirm(info+'\nSimpan data yang valid?')&&await add(ok))msg.textContent='Tersimpan. '+info}
catch(err){msg.textContent='Gagal impor: '+err.message}finally{e.target.value=''}};
function download(name,rows){const cell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('tpl').onclick=()=>download('template-impor.csv',[H]);
Q('.export').forEach(b=>b.onclick=()=>download('data-badan-adhoc.csv',[H,...data.map(d=>F.map(f=>d[f]))]));
$('add').onclick=()=>$('addform').hidden=!$('addform').hidden;
$('addform').innerHTML=F.map((f,i)=>{const L={jk:JK,kategori:CAT,status:ST}[f];return `<div class="field">${L?`<select name="${f}">${L.map(x=>`<option>${x}</option>`).join('')}</select>`:`<input name="${f}" placeholder="${f==='tps'?'TPS (wajib untuk KPPS)':H[i]}" ${REQ(f)?'required':''}>`}</div>`}).join('')+'<button class="btn primary">Simpan</button>';
$('addform').onsubmit=async e=>{e.preventDefault();const d=clean(Object.fromEntries(new FormData(e.target)));if(!d)return alert('Lengkapi semua kolom wajib.');if(data.some(x=>sig(x)===sig(d)))return alert('Data ini sudah ada.');const form=e.target;if(await add([d]))form.reset()};
$('members').onclick=$('tdup').onclick=e=>{const i=e.target.dataset.del;if(i!==undefined&&confirm('Hapus data '+data[i].nama+'?'))change(()=>api('DELETE','?id='+data[i].id))};
$('dupbtn').onclick=()=>{showDup=!showDup;dupView()};
$('wipe').onclick=()=>{const k=$('wipecat').value,n=k?count(data,'kategori',k):data.length;if(!n)return alert('Tidak ada data untuk dihapus.');if(confirm('Hapus '+(k?'semua data '+k:'SEMUA data')+' ('+n+' data)? Tindakan ini tidak bisa dibatalkan.'))change(()=>api('DELETE','?all=1'+(k?'&kategori='+k:'')))};
Q('.nav button').forEach(b=>b.onclick=()=>go(b.dataset.p));$('menu').onclick=()=>$('side').classList.toggle('open');
const refilter=()=>{picked.clear();members()};$('q').oninput=refilter;['fcat','farea','fdesa','fstat'].forEach(i=>$(i).onchange=refilter);$('farea').onchange=()=>{desaOpts('fdesa','farea');refilter()};
$('members').onchange=e=>{const t=e.target;if(t.id==='all')Q('[data-pick]').forEach(b=>{b.checked=t.checked;t.checked?picked.add(+b.dataset.pick):picked.delete(+b.dataset.pick)});else if(t.dataset.pick)t.checked?picked.add(+t.dataset.pick):picked.delete(+t.dataset.pick);info()};
$('bulkgo').onclick=async()=>{const status=$('bulkstat').value,ids=[...picked];if(!ids.length||!status)return alert('Pilih anggota dan status baru terlebih dahulu.');if(!confirm('Ubah status '+ids.length+' anggota menjadi '+status+'?'))return;
if(await change(()=>api('PATCH','',{ids,status}))){picked.clear();$('bulkstat').value='';members()}};
function exportData(kat,per){const list=data.filter(d=>(!kat||d.kategori===kat)&&(!per||d.periode===per));if(!list.length)return alert('Tidak ada data untuk pilihan ini.');
download(['data',kat||'semua-kategori',per||'semua-periode'].join('-').replace(/[^A-Za-z0-9-]+/g,'-')+'.csv',[H,...list.map(d=>F.map(f=>d[f]))])}
$('xgo').onclick=()=>exportData($('xcat').value,$('xper').value);
$('tper').onclick=e=>{const p=e.target.dataset.per;if(p)exportData('',p)};
['rper','rarea','rdesa','rcat'].forEach(i=>$(i).onchange=recap);$('rarea').onchange=()=>{desaOpts('rdesa','rarea');recap()};['metric','kind','period','area'].forEach(i=>$(i).onchange=draw);
async function loadSK(){const files=await (await fetch('/api/sk')).json();if(!Array.isArray(files))throw new Error(files.error);
table('tsk',['NAMA DOKUMEN','KATEGORI','PERIODE','AKSI'],files.map(p=>{const x=p.split('/'),u=encodeURIComponent(p);return row([esc(x.at(-1)),esc(x[1]),esc(x[2].replace(/-/g,' ')),`<a class="btn" href="/api/sk?path=${u}" target="_blank" rel="noopener">Pratinjau</a> <button class="btn" data-sk="${u}">Hapus</button>`])}))}
async function skCall(url,opt){const r=await fetch(url,opt);if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'Server error '+r.status);await loadSK()}
$('skbtn').onclick=()=>$('skform').hidden=!$('skform').hidden;
$('skform').onsubmit=async e=>{e.preventDefault();const f=e.target,file=f.doc.files[0],btn=f.querySelector('button');if(file.size>4e6)return alert('Ukuran file maksimal 4 MB.');btn.disabled=true;
try{await skCall('/api/sk?'+new URLSearchParams({name:file.name,kat:f.kat.value,per:f.per.value}),{method:'POST',headers:{'Content-Type':'application/pdf'},body:file});f.reset()}catch(err){alert('Gagal unggah: '+err.message)}finally{btn.disabled=false}};
$('tsk').onclick=async e=>{const u=e.target.dataset.sk;if(u&&confirm('Hapus dokumen ini?'))try{await skCall('/api/sk?path='+u,{method:'DELETE'})}catch(err){alert('Gagal hapus: '+err.message)}};
render();
loadSK().catch(e=>alert('Gagal memuat arsip SK: '+e.message));
load().then(async()=>{let old=[];try{old=JSON.parse(localStorage.getItem('badanAdhocSarolangun'))||[]}catch(e){}
if(old.length&&!data.length&&confirm('Pindahkan '+old.length+' data dari browser ini ke database?')&&await add(old))localStorage.removeItem('badanAdhocSarolangun')}).catch(e=>alert('Gagal memuat data: '+e.message));
