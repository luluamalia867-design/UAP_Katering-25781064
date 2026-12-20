'use strict';
const $ = id => document.getElementById(id);
const state = {csrf:'', menus:[], activeMenus:[], selected:new Map(), suggestions:[], page:'dashboard', aiGeneration:0};
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rupiah = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n)||0);
const dateLabel = d => d ? new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',year:'numeric'}).format(new Date(d+'T00:00:00')) : '-';
const statusNames = {baru:'Baru',dimasak:'Dimasak',dikirim:'Dikirim',batal:'Batal'};
const categoryList = ['Nasi Kotak','Prasmanan','Kue'];
const titleByPage = {dashboard:'Daftar dapur',order:'Pesanan baru',menu:'Daftar menu',history:'Riwayat pemesan'};
let noticeTimer;
function showNotice(message,bad=false){
    const e=$('notice');e.textContent=message;e.classList.toggle('bad',bad);e.hidden=false;
    clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>e.hidden=true,5500);
}
function showError(id,message=''){
    const e=$(id);e.textContent=message;e.hidden=!message;
}
async function api(route, {method='GET', data, params={}, timeout=35000}={}){
    const url=new URL('api/index.php',document.baseURI);
    url.searchParams.set('r',route);
    Object.entries(params).forEach(([k,v])=>{if(v!=='' && v!==undefined)url.searchParams.set(k,v);});
    const headers={Accept:'application/json'};
    if(data!==undefined) headers['Content-Type']='application/json';
    if(state.csrf) headers['X-CSRF-Token']=state.csrf;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeout);
    try{
        const response=await fetch(url,{method,headers,body:data===undefined?undefined:JSON.stringify(data),credentials:'same-origin',signal:controller.signal});
        let value;
        try{value=await response.json();}catch{throw new Error('Respons server bukan JSON. Pastikan proyek dibuka lewat Laragon, bukan dengan klik file langsung.');}
        if(!response.ok || value.ok===false){
            if(response.status===401 && route!=='login' && route!=='session'){showLogin();showError('loginError','Sesi berakhir. Silakan masuk kembali.');}
            const err=new Error(value.message||'Permintaan gagal.');err.code=value.code;err.status=response.status;throw err;
        }
        return value;
    }catch(err){
        if(err.name==='AbortError')throw new Error('Permintaan terlalu lama. Silakan ulangi atau gunakan pilihan manual.');
        throw err;
    }finally{clearTimeout(timer);}
}
function busy(button,on,label='Memproses...'){
    if(on){button.dataset.original=button.textContent;button.textContent=label;button.disabled=true;}
    else{button.textContent=button.dataset.original||button.textContent;button.disabled=false;}
}
function showLogin(){
    state.csrf='';state.selected.clear();state.suggestions=[];state.aiGeneration++;
    state.menus=[];state.activeMenus=[];
    if($('menuDialog').open)$('menuDialog').close();
    $('orderForm').reset();$('historyForm').reset();resetSuggestions();renderSelection();
    $('historyResult').innerHTML='<div class="empty">Masukkan nomor HP pemesan untuk mencari riwayat.</div>';
    $('ordersList').innerHTML='<div class="empty">Memuat pesanan...</div>';
    $('menuTable').innerHTML='<tr><td colspan="6">Memuat menu...</td></tr>';
    $('loginScreen').hidden=false;$('appScreen').hidden=true;
}
async function showApp(result){
    state.csrf=result.csrf;
    $('staffName').textContent=result.user.nama;
    $('todayLabel').textContent=new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
    showError('loginError');$('loginScreen').hidden=true;$('appScreen').hidden=false;
    await setPage('dashboard');
}
async function setPage(page){
    state.page=page;
    document.querySelectorAll('.page').forEach(s=>s.hidden=s.id!=='page-'+page);
    document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
    $('pageTitle').textContent=titleByPage[page];$('quickOrder').hidden=page==='order';$('notice').hidden=true;
    try{
        if(page==='dashboard') await loadOrders();
        if(page==='menu') await loadMenus();
        if(page==='order') await loadActiveMenus();
    }catch(e){showNotice(e.message,true);}
}
$('loginForm').addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget;const btn=f.querySelector('button[type=submit]');
    showError('loginError');busy(btn,true,'Masuk...');
    try{
        const result=await api('login',{method:'POST',data:{username:$('username').value,password:$('password').value}});
        f.reset();await showApp(result);
    }catch(err){showError('loginError',err.message);}
    finally{busy(btn,false);}
});
$('logout').addEventListener('click',async()=>{
    try{await api('logout',{method:'POST',data:{}});}catch(e){if(e.status!==401){showNotice(e.message,true);return;}}
    $('orderForm').reset();$('historyForm').reset();showLogin();
});
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>setPage(b.dataset.page)));
$('quickOrder').addEventListener('click',()=>setPage('order'));
$('refreshOrders').addEventListener('click',async()=>{try{await loadOrders();}catch(e){showNotice(e.message,true);}});

function statusBadge(status){const st=statusNames[status]?status:'baru';return '<span class="status status-'+st+'">'+esc(statusNames[st])+'</span>';}
function orderCard(o,withActions){
    const actions=o.status==='baru'?[['dimasak','Mulai masak','primary'],['batal','Batalkan','danger']]:o.status==='dimasak'?[['dikirim','Tandai dikirim','primary'],['batal','Batalkan','danger']]:[];
    const itemList=(o.items||[]).map(i=>'<div class="order-menu">'+esc(i.nama_menu)+' <small>× '+esc(i.porsi)+' porsi</small></div>').join('');
    return '<article class="order-card"><div><div class="order-id">PESANAN #'+esc(o.id)+'</div><div class="order-date">'+esc(dateLabel(o.tanggal_acara))+'</div><div class="order-details">'+esc(o.total_porsi)+' porsi</div></div>'+
    '<div><h3>'+esc(o.nama_pemesan)+'</h3><div class="muted">'+esc(o.nomor_hp)+'</div><div class="order-details">'+itemList+'</div><div class="order-details">'+esc(o.alamat)+'</div>'+(o.alergen_diminta?'<div class="order-details"><strong>Alergen yang dihindari:</strong> '+esc(o.alergen_diminta)+'</div>':'')+'</div>'+
    '<div class="right">'+statusBadge(o.status)+'<div class="order-details"><strong>'+esc(rupiah(o.total))+'</strong></div>'+(withActions?'<div class="order-actions">'+actions.map(a=>'<button class="btn '+a[2]+'" data-order="'+esc(o.id)+'" data-status="'+a[0]+'">'+a[1]+'</button>').join('')+'</div>':'')+'</div></article>';
}
async function loadOrders(){
    const r=await api('orders');const list=r.orders;
    $('statActive').textContent=list.length;$('statNew').textContent=list.filter(x=>x.status==='baru').length;$('statCooking').textContent=list.filter(x=>x.status==='dimasak').length;
    $('ordersList').innerHTML=list.length?list.map(o=>orderCard(o,true)).join(''):'<div class="empty">Belum ada pesanan aktif. Buat pesanan baru untuk memulai.</div>';
}
$('ordersList').addEventListener('click',async e=>{
    const b=e.target.closest('button[data-order]');if(!b)return;
    if(b.dataset.status==='batal'&&!confirm('Batalkan pesanan ini? Riwayatnya tetap tersimpan.'))return;
    if(b.dataset.status==='dikirim'&&!confirm('Tandai pesanan sudah dikirim?'))return;
    busy(b,true);
    try{const r=await api('orders/status',{method:'PATCH',params:{id:b.dataset.order},data:{status:b.dataset.status}});await loadOrders();showNotice(r.message);}
    catch(err){showNotice(err.message,true);busy(b,false);}
});

function tags(s){return s?String(s).split(',').filter(Boolean).map(v=>'<span class="tag">'+esc(v)+'</span>').join(''):'<span class="muted">Tidak terdata</span>';}
async function loadMenus(){
    const r=await api('menus',{params:{q:$('menuSearch').value,kategori:$('categoryFilter').value,aktif:$('activeFilter').value}});
    state.menus=r.menus;
    $('menuTable').innerHTML=state.menus.length?state.menus.map(m=>'<tr><td><strong>'+esc(m.nama)+'</strong></td><td>'+esc(m.kategori)+'</td><td>'+esc(rupiah(m.harga))+'</td><td>'+tags(m.alergen)+'</td><td><span class="status status-'+(m.aktif?'aktif':'nonaktif')+'">'+(m.aktif?'Aktif':'Nonaktif')+'</span></td><td><div class="actions"><button class="btn outline" data-edit="'+esc(m.id)+'">Ubah</button><button class="btn '+(m.aktif?'danger':'outline')+'" data-toggle="'+esc(m.id)+'">'+(m.aktif?'Nonaktifkan':'Aktifkan')+'</button></div></td></tr>').join(''):'<tr><td colspan="6"><div class="empty small">Menu tidak ditemukan.</div></td></tr>';
}
let searchTimer;
$('menuSearch').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>loadMenus().catch(e=>showNotice(e.message,true)),300);});
['categoryFilter','activeFilter'].forEach(id=>$(id).addEventListener('change',()=>loadMenus().catch(e=>showNotice(e.message,true))));
function openMenu(m){
    const f=$('menuForm');f.reset();showError('menuError');
    $('menuDialogTitle').textContent=m?'Ubah menu':'Tambah menu';
    if(m){['id','nama','kategori','harga','alergen'].forEach(k=>f.elements[k].value=m[k]);}
    $('menuDialog').showModal();f.elements.nama.focus();
}
$('newMenu').addEventListener('click',()=>openMenu(null));
['closeDialog','cancelDialog'].forEach(id=>$(id).addEventListener('click',()=>$('menuDialog').close()));
$('menuTable').addEventListener('click',async e=>{
    const edit=e.target.closest('[data-edit]'), toggle=e.target.closest('[data-toggle]');
    if(edit){openMenu(state.menus.find(m=>m.id===Number(edit.dataset.edit)));return;}
    if(!toggle)return;const menu=state.menus.find(m=>m.id===Number(toggle.dataset.toggle));if(!menu)return;
    if(menu.aktif&&!confirm('Nonaktifkan '+menu.nama+'? Pesanan lama tetap dapat dilihat.'))return;
    busy(toggle,true);
    try{const r=await api('menus',{method:'PATCH',params:{id:menu.id},data:{aktif:!menu.aktif}});await loadMenus();showNotice(r.message);}
    catch(err){showNotice(err.message,true);busy(toggle,false);}
});
$('menuForm').addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget;const id=f.elements.id.value;const btn=f.querySelector('button[type=submit]');
    showError('menuError');busy(btn,true,'Menyimpan...');
    try{
        const data={nama:f.elements.nama.value,kategori:f.elements.kategori.value,harga:Number(f.elements.harga.value),alergen:f.elements.alergen.value};
        const r=await api('menus',{method:id?'PATCH':'POST',params:id?{id}:{},data});
        $('menuDialog').close();await loadMenus();showNotice(r.message);
    }catch(err){showError('menuError',err.message);}
    finally{busy(btn,false);}
});

async function loadActiveMenus(){
    const r=await api('menus',{params:{aktif:'1'}});
    state.activeMenus=r.menus;
    $('menuChoice').innerHTML='<option value="">Pilih menu</option>'+r.menus.map(m=>'<option value="'+esc(m.id)+'">'+esc(m.nama)+' — '+esc(rupiah(m.harga))+'</option>').join('');
    // Jangan mempertahankan menu yang sudah dinonaktifkan atau info menu yang kedaluwarsa.
    for(const [id,item] of state.selected){const current=r.menus.find(m=>m.id===id);if(current){if(current.alergen!==item.menu.alergen||current.harga!==item.menu.harga)$('checkAllergies').checked=false;item.menu=current;}else{state.selected.delete(id);$('checkAllergies').checked=false;showNotice('Menu yang dinonaktifkan dikeluarkan dari pilihan.',true);}}
    renderSelection();
}
function addSelection(menu){
    if(!menu||!menu.aktif){showError('orderError','Pilih menu yang aktif.');return;}
    if(!state.selected.has(menu.id))state.selected.set(menu.id,{menu,porsi:1});
    $('checkAllergies').checked=false;showError('orderError');renderSelection();
}
$('addMenu').addEventListener('click',()=>addSelection(state.activeMenus.find(m=>m.id===Number($('menuChoice').value))));
function updateTotals(){
    let porsi=0,total=0;
    for(const i of state.selected.values()){
        const qty=Number(i.porsi);if(Number.isInteger(qty)&&qty>0){porsi+=qty;total+=qty*i.menu.harga;}
    }
    $('totalPorsi').textContent=porsi;$('totalPrice').textContent=rupiah(total);
}
function renderSelection(){
    $('selectedItems').innerHTML=state.selected.size?[...state.selected.values()].map(i=>'<div class="selected-item"><div><strong>'+esc(i.menu.nama)+'</strong><small>'+esc(rupiah(i.menu.harga))+' / porsi</small><small>Alergen: '+esc(i.menu.alergen||'tidak terdata')+'</small></div><label><span class="muted">Porsi</span><input type="number" min="1" max="100000" required data-qty="'+esc(i.menu.id)+'" value="'+esc(i.porsi)+'" aria-label="Jumlah porsi '+esc(i.menu.nama)+'"></label><button type="button" class="icon-btn" data-remove="'+esc(i.menu.id)+'" aria-label="Hapus '+esc(i.menu.nama)+'">×</button></div>').join(''):'<div class="empty small">Belum ada menu dipilih.</div>';
    updateTotals();
}
$('selectedItems').addEventListener('input',e=>{
    const input=e.target.closest('[data-qty]');if(!input)return;const item=state.selected.get(Number(input.dataset.qty));
    if(item){item.porsi=input.value===''?'':Number(input.value);updateTotals();$('checkAllergies').checked=false;}
});
$('selectedItems').addEventListener('click',e=>{
    const b=e.target.closest('[data-remove]');if(!b)return;state.selected.delete(Number(b.dataset.remove));$('checkAllergies').checked=false;renderSelection();
});
function resetSuggestions(){
    state.aiGeneration++;state.suggestions=[];$('checkAllergies').checked=false;
    $('aiResult').innerHTML='<p class="muted">Saran hanya membantu pemilihan. Kamu tetap dapat memilih menu secara manual.</p>';
}
['story','allergens'].forEach(id=>$(id).addEventListener('input',resetSuggestions));
$('aiButton').addEventListener('click',async()=>{
    const story=$('story').value.trim();const alergen=$('allergens').value;
    if(!story){$('aiResult').innerHTML='<p class="error-text">Isi cerita acara terlebih dahulu.</p>';return;}
    const gen=++state.aiGeneration;state.suggestions=[];const btn=$('aiButton');busy(btn,true,'Meminta saran...');
    $('aiResult').innerHTML='<p class="muted">Memeriksa menu dan meminta saran. Jika gagal, tetap pilih menu manual.</p>';
    try{
        const r=await api('ai/suggest',{method:'POST',data:{cerita:story,alergen_diminta:alergen}});
        if(gen!==state.aiGeneration)return;
        state.suggestions=r.suggestions;
        $('aiResult').innerHTML='<p class="muted">'+esc(r.message)+'</p>'+(r.excluded_allergens.length?'<p class="muted"><strong>Filter:</strong> '+esc(r.excluded_allergens.join(', '))+'</p>':'')+state.suggestions.map(m=>'<div class="suggestion"><div><strong>'+esc(m.nama)+'</strong><p>'+esc(rupiah(m.harga))+' / porsi · Alergen: '+esc(m.alergen||'tidak terdata')+'</p></div><button type="button" class="btn outline" data-suggest="'+esc(m.id)+'">Pilih</button></div>').join('');
    }catch(err){if(gen===state.aiGeneration)$('aiResult').innerHTML='<p class="error-text">'+esc(err.message)+'</p><p class="muted">Gunakan daftar menu aktif di bagian pilihan menu.</p>';}
    finally{busy(btn,false);}
});
$('aiResult').addEventListener('click',e=>{
    const b=e.target.closest('[data-suggest]');if(!b)return;
    const m=state.suggestions.find(m=>m.id===Number(b.dataset.suggest));if(m)addSelection(m);
});
$('orderForm').addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget;showError('orderError');
    if(state.selected.size===0){showError('orderError','Tambahkan minimal satu menu.');return;}
    if(![...state.selected.values()].every(i=>Number.isInteger(Number(i.porsi))&&Number(i.porsi)>=1&&Number(i.porsi)<=100000)){showError('orderError','Jumlah porsi harus bilangan bulat positif.');return;}
    if(!$('checkAllergies').checked){showError('orderError','Konfirmasi pemeriksaan alergen dahulu.');return;}
    const data=Object.fromEntries(new FormData(f));data.items=[...state.selected.values()].map(i=>({menu_id:i.menu.id,porsi:Number(i.porsi)}));data.pemeriksaan_alergen=true;
    const btn=$('saveOrder');busy(btn,true,'Menyimpan...');
    try{
        const r=await api('orders',{method:'POST',data});
        f.reset();state.selected.clear();resetSuggestions();renderSelection();
        await setPage('dashboard');showNotice(r.message+' (#'+r.order.id+')');
    }catch(err){showError('orderError',err.message);}
    finally{busy(btn,false);}
});
$('historyForm').addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget;const btn=f.querySelector('button');busy(btn,true,'Mencari...');
    try{
        const r=await api('history',{params:{nomor_hp:f.elements.nomor_hp.value}});
        $('historyResult').innerHTML=r.orders.length?r.orders.map(o=>orderCard(o,false)).join(''):'<div class="empty">Belum ada riwayat untuk nomor HP tersebut.</div>';
    }catch(err){$('historyResult').innerHTML='<p class="error-text">'+esc(err.message)+'</p>';}
    finally{busy(btn,false);}
});
(async()=>{try{const r=await api('session');await showApp(r);}catch(err){if(err.status!==401)showError('loginError',err.message);}})();
