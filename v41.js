/* V4.1 feature extension; preserves existing IndexedDB data */
(()=>{
const $=s=>document.querySelector(s), e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), n=x=>Math.max(0,Number(x)||0), rp=x=>'Rp '+n(x).toLocaleString('id-ID'), date=()=>new Date().toISOString().slice(0,10);
const oldRender=render;
[['production','📐','Produksi pintar'],['finance','💰','Keuangan'],['customers','👥','Pelanggan'],['cloud','☁','Cloud & tim']].forEach(x=>{let b=document.createElement('button');b.className='navbtn';b.dataset.page=x[0];b.innerHTML='<span class="navicon">'+x[1]+'</span>'+x[2];b.onclick=()=>nav(x[0]);$('#sidebar').appendChild(b)});
document.title='Sistem Usaha Produksi V4.1';let ver=document.querySelector('.brand div div:last-child');if(ver)ver.textContent='VERSI 4.1';
let css=document.createElement('style');css.textContent='.v41form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.v41form label{font-size:12px;color:var(--muted);font-weight:700}.v41form input,.v41form select,.v41form textarea{width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;background:#151b18;color:var(--ink)}.v41actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.v41small{font-size:12px;color:var(--muted)}@media(max-width:650px){.v41form{grid-template-columns:1fr}}';document.head.appendChild(css);
render=async function(){document.querySelectorAll('.navbtn').forEach(b=>b.classList.toggle('active',b.dataset.page===currentPage));if(currentPage==='production')return production();if(currentPage==='inventory'){await oldRender();return addStockMovements()}if(currentPage==='finance')return finance();if(currentPage==='customers')return customers();if(currentPage==='cloud')return cloud();return oldRender()};
function head(t,s){return '<div class="pagehead"><div><h1>'+t+'</h1><div class="sub">'+s+'</div></div></div>'}
function input(label,id,type,val,ph){return '<div><label>'+label+'</label><input id="'+id+'" type="'+(type||'text')+'" value="'+e(val||'')+'" placeholder="'+e(ph||'')+'"></div>'}
async function production(){
let mats=await all('materials'),rows=[{name:'Profil utama',length:0,count:1}];
$('#main').innerHTML=head('Produksi pintar','Estimasi kebutuhan profil berdasarkan daftar potongan dan jumlah unit')+'<div class="grid two"><section class="card"><h3 class="sectiontitle">Ukuran proyek</h3><div class="v41form">'+input('Nama proyek','pName','text','','Contoh pagar rumah')+input('Lebar (cm)','pW','number')+input('Tinggi (cm)','pH','number')+input('Panjang/kedalaman (cm)','pL','number')+input('Jumlah unit','pQty','number','1')+input('Panjang stok (meter)','pBar','number','6')+input('Cadangan susut (%)','pWaste','number','10')+'</div><hr><h3 class="sectiontitle">Daftar potongan</h3><div id="cutRows"></div><div class="v41actions"><button class="btn secondary" id="addCut">+ Potongan</button><button class="btn" id="calcCut">Hitung</button></div></section><section class="card"><h3 class="sectiontitle">Hasil estimasi</h3><div id="cutResult" class="resultbox">Masukkan daftar potongan.</div><p class="v41small">Hasil belum mengoptimalkan nesting, kerf mata potong, sambungan, dan detail konstruksi. Cocokkan dengan gambar kerja sebelum membeli bahan.</p></section></div>';
function draw(){$('#cutRows').innerHTML=rows.map((r,i)=>'<div class="v41form" style="margin:8px 0;padding:8px;border:1px solid var(--line);border-radius:9px"><div><label>Nama bahan</label><input data-i="'+i+'" data-k="name" value="'+e(r.name)+'" list="matlist"></div><div><label>Panjang potong (cm)</label><input type="number" data-i="'+i+'" data-k="length" value="'+r.length+'"></div><div><label>Jumlah potong / unit</label><input type="number" data-i="'+i+'" data-k="count" value="'+r.count+'"></div><button class="btn danger small" data-rm="'+i+'">Hapus</button></div>').join('')+'<datalist id="matlist">'+mats.map(x=>'<option value="'+e(x.name)+'">').join('')+'</datalist>';$('#cutRows').querySelectorAll('[data-i]').forEach(x=>x.oninput=()=>{let r=rows[+x.dataset.i];r[x.dataset.k]=x.dataset.k==='name'?x.value:n(x.value)});$('#cutRows').querySelectorAll('[data-rm]').forEach(x=>x.onclick=()=>{rows.splice(+x.dataset.rm,1);draw()})}
draw();$('#addCut').onclick=()=>{rows.push({name:'',length:0,count:1});draw()};
$('#calcCut').onclick=()=>{let qty=Math.max(1,n($('#pQty').value)||1),bar=Math.max(.01,n($('#pBar').value)||6),w=n($('#pWaste').value)/100;let d=rows.map(r=>{let total=n(r.length)/100*n(r.count)*qty*(1+w),bars=Math.ceil(total/bar);return {name:r.name,total,bars,left:bars*bar-total}});$('#cutResult').innerHTML='<b>'+e($('#pName').value||'Estimasi produksi')+'</b><hr>'+d.map(x=>'<div class="between"><span>'+e(x.name||'Bahan')+'<br><small>'+x.total.toFixed(2)+' m kebutuhan</small></span><b>'+x.bars+' batang<br><small>Sisa '+x.left.toFixed(2)+' m</small></b></div>').join('')};
}
async function finance(){
let data=(await all('expenses')).filter(x=>x.v41),mo=date().slice(0,7),inc=data.filter(x=>x.type==='income'),out=data.filter(x=>x.type==='expense'),sum=a=>a.reduce((s,x)=>s+n(x.amount),0),a=sum(inc.filter(x=>(x.date||'').startsWith(mo))),b=sum(out.filter(x=>(x.date||'').startsWith(mo)));
$('#main').innerHTML=head('Keuangan usaha','Catat transaksi kas masuk dan keluar')+'<div class="grid stats"><div class="card"><div class="statlabel">Pemasukan bulan ini</div><div class="statvalue">'+rp(a)+'</div></div><div class="card"><div class="statlabel">Pengeluaran bulan ini</div><div class="statvalue">'+rp(b)+'</div></div><div class="card"><div class="statlabel">Arus kas bersih</div><div class="statvalue">'+rp(a-b)+'</div></div><div class="card"><div class="statlabel">Saldo tercatat</div><div class="statvalue">'+rp(sum(inc)-sum(out))+'</div></div></div><section class="card"><h3 class="sectiontitle">Tambah transaksi</h3><div class="v41form"><div><label>Jenis</label><select id="fType"><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select></div>'+input('Tanggal','fDate','date',date())+'<div><label>Kategori</label><select id="fCat"><option>Penjualan</option><option>DP pelanggan</option><option>Pelunasan</option><option>Pembelian bahan</option><option>Gaji / tenaga kerja</option><option>BBM / transport</option><option>Operasional</option><option>Lainnya</option></select></div>'+input('Nominal (Rp)','fAmount','number','0')+input('Catatan','fNote')+'</div><div class="v41actions"><button class="btn" id="fSave">Simpan transaksi</button></div></section><section class="card" style="margin-top:14px"><h3 class="sectiontitle">Riwayat transaksi</h3><div class="tablewrap"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Catatan</th><th>Nominal</th><th>Aksi</th></tr></thead><tbody>'+data.map(x=>'<tr><td>'+e(x.date)+'</td><td>'+e(x.type)+'</td><td>'+e(x.category)+'</td><td>'+e(x.note)+'</td><td>'+rp(x.amount)+'</td><td><button class="btn danger small" data-fdel="'+x.id+'">Hapus</button></td></tr>').join('')+'</tbody></table></div></section>';
$('#fSave').onclick=async()=>{let v=n($('#fAmount').value);if(!v)return toast('Isi nominal terlebih dahulu');await put('expenses',{v41:true,type:$('#fType').value,date:$('#fDate').value||date(),category:$('#fCat').value,amount:v,note:$('#fNote').value});toast('Transaksi tersimpan');nav('finance')};$('#main').querySelectorAll('[data-fdel]').forEach(x=>x.onclick=async()=>{if(confirm('Hapus transaksi?')){await del('expenses',x.dataset.fdel);nav('finance')}});
}
async function customers(){
let data=(await all('settings')).filter(x=>x.kind==='customer');
$('#main').innerHTML=head('Data pelanggan','Simpan kontak dan alamat proyek')+'<section class="card"><h3 class="sectiontitle">Tambah pelanggan</h3><div class="v41form">'+input('Nama','cName')+input('Nomor WhatsApp','cPhone','tel')+'<div><label>Alamat proyek</label><textarea id="cAddress"></textarea></div>'+input('Catatan','cNote')+'</div><div class="v41actions"><button class="btn" id="cSave">Simpan pelanggan</button></div></section><section class="card" style="margin-top:14px"><h3 class="sectiontitle">Daftar pelanggan</h3><div class="tablewrap"><table><thead><tr><th>Nama</th><th>WhatsApp</th><th>Alamat</th><th>Aksi</th></tr></thead><tbody>'+data.map(x=>'<tr><td>'+e(x.name)+'</td><td>'+e(x.phone)+'</td><td>'+e(x.address)+'</td><td><button class="btn danger small" data-cdel="'+x.id+'">Hapus</button></td></tr>').join('')+'</tbody></table></div></section>';
$('#cSave').onclick=async()=>{let name=$('#cName').value.trim();if(!name)return toast('Nama wajib diisi');await put('settings',{kind:'customer',name,phone:$('#cPhone').value,address:$('#cAddress').value,note:$('#cNote').value});toast('Pelanggan tersimpan');nav('customers')};$('#main').querySelectorAll('[data-cdel]').forEach(x=>x.onclick=async()=>{if(confirm('Hapus pelanggan?')){await del('settings',x.dataset.cdel);nav('customers')}});
}
async function addStockMovements(){
 const table=$('#main table');if(!table)return;
 const head=table.querySelector('thead tr');if(head&&!head.querySelector('[data-v41head]')){let th=document.createElement('th');th.textContent='Mutasi stok';th.dataset.v41head='1';head.appendChild(th)}
 const rows=table.querySelectorAll('tbody tr');
 for(const tr of rows){if(tr.querySelector('[data-v41move]'))continue;let edit=tr.querySelector('[data-edit]');if(!edit)continue;let id=edit.dataset.edit,td=document.createElement('td'),btn=document.createElement('button');btn.className='btn secondary small';btn.textContent='Stok ±';btn.dataset.v41move='1';btn.onclick=async()=>{let item=(await all('materials')).find(x=>x.id===Number(id));if(!item)return;modal('<h2>Mutasi stok: '+e(item.name)+'</h2><div class="v41form"><div><label>Jenis</label><select id="mvType"><option value="in">Stok masuk</option><option value="out">Stok keluar</option><option value="adjust">Set stok akhir</option></select></div><div><label>Jumlah ('+e(item.unit||'pcs')+')</label><input id="mvQty" type="number" min="0" step="0.01"></div><div class="full"><label>Catatan</label><input id="mvNote" placeholder="Pembelian / pemakaian / koreksi"></div></div><p class="v41small">Stok saat ini: '+item.stock+' '+e(item.unit||'pcs')+'</p><div class="modalfoot"><button class="btn outline" onclick="closeModal()">Batal</button><button class="btn" id="mvSave">Simpan mutasi</button></div>');$('#mvSave').onclick=async()=>{let q=n($('#mvQty').value),type=$('#mvType').value;if(!q){toast('Jumlah harus lebih dari nol');return}let before=n(item.stock),after=type==='in'?before+q:type==='out'?Math.max(0,before-q):q;if(type==='out'&&q>before){toast('Stok tidak mencukupi');return}item.stock=after;item.movements=Array.isArray(item.movements)?item.movements:[];item.movements.push({date:date(),type,qty:q,before,after,note:$('#mvNote').value.trim()});await put('materials',item);closeModal();toast('Mutasi stok tersimpan');nav('inventory')};};td.appendChild(btn);tr.appendChild(td)}
}
let sbClient=null;
const SB_URL='https://zlukagcjmjsqtdozspjx.supabase.co';
const SB_KEY='sb_publishable_mKMFH_FLeahVbf_MVUCueg_Sk-HLKx5';
async function loadSupabase(){
 if(window.supabase?.createClient)return window.supabase.createClient(SB_URL,SB_KEY);
 if(!window.__supabaseSdkPromise){
  window.__supabaseSdkPromise=new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
   s.onload=()=>window.supabase?.createClient?resolve(true):reject(new Error('SDK Supabase tidak tersedia'));
   s.onerror=()=>reject(new Error('Tidak dapat memuat pustaka Supabase. Periksa koneksi internet.'));
   document.head.appendChild(s);
  });
 }
 await window.__supabaseSdkPromise;
 return window.supabase.createClient(SB_URL,SB_KEY);
}
async function localSnapshot(){
 let data={};
 for(const name of ['materials','catalog','orders','settings','expenses'])data[name]=await all(name);
 return {app:'Sistem Usaha Produksi',version:'4.1.0',created_at:new Date().toISOString(),data};
}
async function restoreSnapshot(payload){
 if(!payload?.data)throw new Error('Format data cloud tidak dikenali');
 for(const name of ['materials','catalog','orders','settings','expenses']){
  await clearStore(name);
  for(const item of (payload.data[name]||[]))await put(name,item);
 }
}
async function cloud(){
 $('#main').innerHTML=head('Cloud & multi-user','Cadangan online aman per akun Supabase')+
 '<section class="card"><div id="cloudState" class="pill warn">Memeriksa koneksi…</div><div id="cloudBody" style="margin-top:14px">Memuat layanan cloud…</div></section>'+
 '<section class="card" style="margin-top:14px"><h3 class="sectiontitle">Cara kerja dan keamanan</h3><ul><li>Data utama tetap tersimpan di HP seperti sebelumnya.</li><li>Upload membuat cadangan cloud dan memperbarui ruang kerja akun ini.</li><li>Pemulihan mengganti data lokal dengan data cloud setelah konfirmasi.</li><li>Setiap akun hanya dapat mengakses datanya sendiri melalui RLS.</li></ul><p class="v41small">Sinkronisasi otomatis real-time antarperangkat belum diaktifkan. Gunakan upload dan pulihkan secara manual.</p></section>';
 try{
  sbClient=await loadSupabase();
  const {data:{session},error}=await sbClient.auth.getSession();
  if(error)throw error;
  drawCloud(session?.user||null);
 }catch(err){
  $('#cloudState').className='pill red';$('#cloudState').textContent='Belum terhubung';
  $('#cloudBody').innerHTML='<p>'+e(err.message)+'</p><p class="v41small">Pastikan internet aktif dan SQL schema V4.1 sudah dijalankan di Supabase SQL Editor.</p>';
 }
}
function drawCloud(user){
 const state=$('#cloudState'),body=$('#cloudBody');if(!state||!body)return;
 if(!user){
  state.className='pill warn';state.textContent='Belum login';
  body.innerHTML='<h3 class="sectiontitle">Masuk atau daftar akun</h3><div class="v41form"><div class="full"><label>Email</label><input id="sbEmail" type="email" autocomplete="email" placeholder="nama@email.com"></div><div class="full"><label>Password</label><input id="sbPassword" type="password" autocomplete="current-password" placeholder="Minimal 6 karakter"></div></div><div class="v41actions"><button class="btn" id="sbLogin">Masuk</button><button class="btn secondary" id="sbSignup">Daftar akun</button></div><p class="v41small">Jika pendaftaran meminta verifikasi, buka email untuk mengonfirmasi akun terlebih dahulu.</p>';
  const credentials=()=>({email:$('#sbEmail').value.trim(),password:$('#sbPassword').value});
  $('#sbLogin').onclick=async()=>{const c=credentials();if(!c.email||!c.password)return toast('Isi email dan password');const b=$('#sbLogin');b.disabled=true;try{const {data,error}=await sbClient.auth.signInWithPassword(c);if(error)throw error;drawCloud(data.user)}catch(err){alert('Gagal masuk: '+err.message)}finally{b.disabled=false}};
  $('#sbSignup').onclick=async()=>{const c=credentials();if(!c.email||c.password.length<6)return toast('Isi email dan password minimal 6 karakter');const b=$('#sbSignup');b.disabled=true;try{const {data,error}=await sbClient.auth.signUp(c);if(error)throw error;if(data.session)drawCloud(data.user);else alert('Pendaftaran berhasil. Periksa email untuk verifikasi, lalu masuk kembali.')}catch(err){alert('Gagal daftar: '+err.message)}finally{b.disabled=false}};
  return;
 }
 state.className='pill';state.textContent='Login: '+user.email;
 body.innerHTML='<p>Akun aktif: <b>'+e(user.email)+'</b></p><div class="v41actions"><button class="btn" id="sbUpload">Cadangkan & kirim ke cloud</button><button class="btn secondary" id="sbRestore">Pulihkan dari cloud</button><button class="btn outline" id="sbLogout">Keluar akun</button></div><div id="sbMsg" class="v41small" style="margin-top:12px">Data lokal tidak berubah sampai kamu memilih pemulihan.</div>';
 $('#sbUpload').onclick=async()=>{const b=$('#sbUpload'),msg=$('#sbMsg');b.disabled=true;try{
  const snap=await localSnapshot();
  const {error:backupError}=await sbClient.from('user_backups').insert({user_id:user.id,backup_name:'Cadangan '+new Date().toLocaleString('id-ID'),app_data:snap});
  if(backupError)throw backupError;
  const {error}=await sbClient.from('user_workspaces').upsert({user_id:user.id,app_data:snap,updated_at:new Date().toISOString()},{onConflict:'user_id'});
  if(error)throw error;
  msg.textContent='Berhasil: cadangan tersimpan dan ruang kerja cloud diperbarui.';
 }catch(err){msg.textContent='Gagal mengirim: '+err.message}finally{b.disabled=false}};
 $('#sbRestore').onclick=async()=>{if(!confirm('Pulihkan data cloud? Data lokal saat ini akan diganti. Buat cadangan lokal terlebih dahulu.'))return;const b=$('#sbRestore'),msg=$('#sbMsg');b.disabled=true;try{
  const {data,error}=await sbClient.from('user_workspaces').select('app_data').eq('user_id',user.id).maybeSingle();
  if(error)throw error;if(!data?.app_data)throw new Error('Belum ada data ruang kerja di cloud. Upload dari perangkat yang memiliki data terlebih dahulu.');
  const local=await localSnapshot();
  const {error:backupError}=await sbClient.from('user_backups').insert({user_id:user.id,backup_name:'Sebelum pemulihan '+new Date().toLocaleString('id-ID'),app_data:local});
  if(backupError)throw backupError;
  await restoreSnapshot(data.app_data);msg.textContent='Pemulihan selesai. Memuat ulang tampilan…';nav('dashboard');
 }catch(err){msg.textContent='Gagal memulihkan: '+err.message}finally{b.disabled=false}};
 $('#sbLogout').onclick=async()=>{const {error}=await sbClient.auth.signOut();if(error)alert(error.message);else drawCloud(null)};
}
})();