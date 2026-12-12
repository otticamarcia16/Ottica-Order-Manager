(() => {
const $ = id => document.getElementById(id);
const today = new Date(); const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const uid = () => 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
const defaults = [{id:'essilor',name:'Essilor',color:'#3974c6'},{id:'sel',name:'Sel Optical',color:'#1d9a8a'},{id:'tokai',name:'Tokai',color:'#8057c7'}];
let db = load(); let calendarDate = new Date(today.getFullYear(),today.getMonth(),1), selectedDate=iso(today), calendarMode='order', calendarView='month', selectedSupplier=null;
function load(){try{const x=JSON.parse(localStorage.getItem('oom-data'));if(x&&Array.isArray(x.orders)&&Array.isArray(x.suppliers)){x.orders.forEach(o=>{if(o.status==='Ordinato / in lavorazione')o.status='Ordinato (in attesa)';});return x;}}catch(e){}return {suppliers:defaults,orders:[]};}
function save(){localStorage.setItem('oom-data',JSON.stringify(db));$('saveStatus').textContent='Salvato · '+new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});}
function supplier(id){return db.suppliers.find(s=>s.id===id)||{name:'Fornitore sconosciuto',color:'#64748b'};}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function statusClass(s){return s.includes('completato')?'good':s.includes('Parzial')||s.includes('lavorazione')||s.includes('attesa')?'warn':s.includes('Annullato')?'bad':'';}
function statusOf(o){if(o.status==='Annullato')return o.status;const total=o.lines.reduce((a,l)=>a+Number(l.qty||1),0),arrived=o.lines.reduce((a,l)=>a+Number(l.arrived||0),0);if(arrived>0&&arrived<total)return 'Parzialmente arrivato';if(total>0&&arrived>=total)return 'Arrivato / completato';return o.status;}
function eventDate(o,l){if(calendarMode==='order')return o.date;return l.arrivalActual||'';}
function orderTitle(o){return o.lines.map(l=>l.model||l.type||'Riga').filter(Boolean).join(', ')||'Ordine senza descrizione';}
function orderCard(o){const s=supplier(o.supplierId),st=statusOf(o);return `<article class="order-card" style="--supplier-color:${s.color}"><div><h4>${esc(s.name)} · ${esc(orderTitle(o))}</h4><div class="meta">${o.date?new Date(o.date+'T12:00:00').toLocaleDateString('it-IT'):''} ${o.reference?'· Rif. '+esc(o.reference):''}<br>${o.lines.map(l=>`${esc(l.type||'Lente')} · ${esc(l.material||'')} · ${Number(l.arrived||0)}/${Number(l.qty||1)} arrivate${l.arrivalActual?' · arrivo '+new Date(l.arrivalActual+'T12:00:00').toLocaleDateString('it-IT'):''}`).join('<br>')}</div><div style="margin-top:7px"><span class="status ${statusClass(st)}">${esc(st)}</span>${o.refits?.length?` <span class="status warn">${o.refits.length} rifacimento/i</span>`:''}</div>${o.notes?`<div class="meta" style="margin-top:6px">${esc(o.notes)}</div>`:''}<div class="history">${(o.history||[]).length} eventi registrati</div></div><div class="card-actions"><button class="mini-btn" data-edit="${o.id}">Modifica</button><button class="mini-btn" data-history="${o.id}">Cronologia</button><button class="mini-btn" data-refit="${o.id}">＋ Rifacimento</button>${o.status!=='Annullato'?`<button class="mini-btn" data-cancel="${o.id}">Annulla ordine</button>`:''}<button class="mini-btn" data-delete="${o.id}" style="color:#a4322d">Elimina definitivamente</button></div></article>`;}
function bindCards(root){root.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editOrder(b.dataset.edit));root.querySelectorAll('[data-history]').forEach(b=>b.onclick=()=>showHistory(b.dataset.history));root.querySelectorAll('[data-refit]').forEach(b=>b.onclick=()=>openRefit(b.dataset.refit));root.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>cancelOrder(b.dataset.cancel));root.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>deleteOrder(b.dataset.delete));}
function renderAll(){renderDashboard();renderSuppliers();renderFilters();renderOrders();renderCalendar();}
function renderDashboard(){
 const active=db.orders.filter(o=>!['Arrivato / completato','Annullato'].includes(statusOf(o)));
 const count=s=>db.orders.filter(o=>statusOf(o)===s || (s==='Ordinato (in attesa)'&&o.status==='Ordinato / in lavorazione')).length;
 const stats=[
  ['Da inviare',count('Da inviare'),'blue'],
  ['Ordinati · in attesa',count('Ordinato (in attesa)'),'blue'],
  ['In lavorazione',count('In lavorazione'),'violet'],
  ['Arrivati parzialmente',count('Parzialmente arrivato'),'amber'],
  ['Completati',count('Arrivato / completato'),'green'],
  ['Rifacimenti / problemi',count('Rifacimento / problema'),'rose'],
  ['Annullati',count('Annullato'),'grey']
 ];
 $('dashboardStats').innerHTML=stats.map(([label,n,color])=>`<button class="stat-card ${color}" data-stat="${esc(label)}"><strong>${n}</strong><span>${label}</span></button>`).join('');
 const latest=[...db.orders].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,6);
 $('dashboardLatest').innerHTML=latest.length?`<div class="table-wrap"><table class="dash-table"><thead><tr><th>Data</th><th>Fornitore</th><th>Righe</th><th>Stato</th></tr></thead><tbody>${latest.map(o=>`<tr><td>${o.date?new Date(o.date+'T12:00:00').toLocaleDateString('it-IT'):'—'}</td><td>${esc(supplier(o.supplierId).name)}</td><td>${o.lines.length}</td><td><span class="status ${statusClass(statusOf(o))}">${esc(statusOf(o))}</span></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Ancora nessun ordine inserito.</div>';
 const totals=db.suppliers.map(s=>({s,n:db.orders.filter(o=>o.supplierId===s.id&&!['Arrivato / completato','Annullato'].includes(statusOf(o))).length})).sort((a,b)=>b.n-a.n),max=Math.max(1,...totals.map(x=>x.n));
 $('dashboardSuppliers').innerHTML=totals.length?totals.map(x=>`<div class="supplier-bar"><div><i class="supplier-mark" style="background:${x.s.color}"></i><b>${esc(x.s.name)}</b><strong>${x.n}</strong></div><span class="bar-track"><i style="width:${Math.round(x.n/max*100)}%;background:${x.s.color}"></i></span></div>`).join(''):'<div class="empty">Aggiungi un fornitore per iniziare.</div>';
 const breakdown=[['Ordinati / in attesa',count('Ordinato (in attesa)'),'#2874d0'],['In lavorazione',count('In lavorazione'),'#8057c7'],['Arrivati parzialmente',count('Parzialmente arrivato'),'#e5a323']];
 const total=breakdown.reduce((a,x)=>a+x[1],0);
 $('dashboardBreakdown').innerHTML=`<div class="breakdown-total"><strong>${active.length}</strong><span>ordini ancora aperti</span></div>${breakdown.map(([label,n,c])=>`<div class="breakdown-row"><span><i class="dot" style="background:${c}"></i>${label}</span><b>${n}</b></div>`).join('')}`;
 const arrivals=[];db.orders.forEach(o=>o.lines.forEach(l=>{if(l.arrivalActual)arrivals.push({o,l,date:l.arrivalActual});}));
 arrivals.sort((a,b)=>b.date.localeCompare(a.date));
 $('dashboardArrivals').innerHTML=arrivals.length?arrivals.slice(0,5).map(x=>`<div class="arrival-row"><span><b>${esc(supplier(x.o.supplierId).name)}</b><small>${esc(x.l.model||x.l.type||'Lente')} · ${Number(x.l.arrived||0)} arrivate</small></span><time>${new Date(x.date+'T12:00:00').toLocaleDateString('it-IT')}</time></div>`).join(''):'<div class="empty">Gli arrivi effettivi registrati compariranno qui.</div>';
 $('dashboardStats').querySelectorAll('[data-stat]').forEach(b=>b.onclick=()=>{switchView('orders');$('statusFilter').value=b.dataset.stat==='Ordinati · in attesa'?'Ordinato (in attesa)':b.dataset.stat==='In lavorazione'?'In lavorazione':b.dataset.stat==='Arrivati parzialmente'?'Parzialmente arrivato':b.dataset.stat==='Completati'?'Arrivato / completato':b.dataset.stat==='Rifacimenti / problemi'?'Rifacimento / problema':b.dataset.stat==='Annullati'?'Annullato':b.dataset.stat;$('statusFilter').dispatchEvent(new Event('input'));});
 document.querySelectorAll('[data-goto="orders"]').forEach(b=>b.onclick=()=>switchView('orders'));
}
function renderFilters(){const v=$('supplierFilter').value;$('supplierFilter').innerHTML='<option value="">Tutti i fornitori</option>'+db.suppliers.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');$('supplierFilter').value=v;}
function renderOrders(){let list=[...db.orders].sort((a,b)=>b.date.localeCompare(a.date));const q=$('searchInput').value.toLowerCase(),sup=$('supplierFilter').value,st=$('statusFilter').value,from=$('fromDate').value,to=$('toDate').value;list=list.filter(o=>{const hay=[supplier(o.supplierId).name,o.reference,o.notes,orderTitle(o),...o.lines.map(l=>[l.model,l.type,l.material,l.treatment,l.notes].join(' '))].join(' ').toLowerCase();return (!q||hay.includes(q))&&(!sup||o.supplierId===sup)&&(!st||statusOf(o)===st||o.status===st)&&(!from||o.date>=from)&&(!to||o.date<=to);});$('allOrders').innerHTML=list.length?list.map(orderCard).join(''):'<div class="empty">Nessun ordine corrisponde ai filtri.</div>';bindCards($('allOrders'));}
function renderSuppliers(){ $('supplierCards').innerHTML=db.suppliers.map(s=>{const arr=db.orders.filter(o=>o.supplierId===s.id),open=arr.filter(o=>!['Arrivato / completato','Annullato'].includes(statusOf(o))).length;return `<button class="supplier-card" data-supplier="${s.id}"><strong><i class="supplier-mark" style="background:${s.color}"></i>${esc(s.name)}</strong><small>${arr.length} ordini · ${open} aperti</small></button>`}).join('')||'<div class="empty">Nessun fornitore.</div>';document.querySelectorAll('[data-supplier]').forEach(b=>b.onclick=()=>showSupplier(b.dataset.supplier));}
function showSupplier(id){selectedSupplier=id;const s=supplier(id),orders=db.orders.filter(o=>o.supplierId===id).sort((a,b)=>b.date.localeCompare(a.date));$('supplierDetail').classList.remove('hidden');$('supplierDetail').innerHTML=`<div class="section-head"><div><h3><i class="supplier-mark" style="background:${s.color}"></i>${esc(s.name)}</h3><p>${orders.length} ordini nello storico</p></div><button class="secondary" id="closeSupplierDetail">Chiudi scheda</button></div><div class="order-list">${orders.length?orders.map(orderCard).join(''):'<div class="empty">Nessun ordine registrato per questo fornitore.</div>'}</div>`;$('closeSupplierDetail').onclick=()=>$('supplierDetail').classList.add('hidden');bindCards($('supplierDetail'));$('supplierDetail').scrollIntoView({behavior:'smooth',block:'start'});}
function openDayOrdersModal(){
 const modal=$('dayOrdersModal');
 if(modal){modal.classList.remove('hidden');document.body.classList.add('modal-open');}
}
function closeDayOrdersModal(){
 const modal=$('dayOrdersModal');
 if(modal){modal.classList.add('hidden');document.body.classList.remove('modal-open');}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-close-day-modal]'))closeDayOrdersModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDayOrdersModal();});

function renderCalendar(){
 const y=calendarDate.getFullYear(),m=calendarDate.getMonth();let start,end,label;
 if(calendarView==='month'){
  start=new Date(y,m,1);const offset=(start.getDay()+6)%7;start.setDate(start.getDate()-offset);
  end=new Date(start);end.setDate(start.getDate()+41);
  label=new Intl.DateTimeFormat('it-IT',{month:'long',year:'numeric'}).format(calendarDate);
 }else{
  start=new Date(calendarDate);const offset=(start.getDay()+6)%7;start.setDate(start.getDate()-offset);
  end=new Date(start);end.setDate(start.getDate()+6);
  label=`${start.toLocaleDateString('it-IT')} – ${end.toLocaleDateString('it-IT')}`;
 }
 $('periodLabel').textContent=label;
 let html=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'].map(x=>`<div class="weekday">${x}</div>`).join('');
 let d=new Date(start);
 while(d<=end){
  const key=iso(d),inMonth=d.getMonth()===m,items=[];
  db.orders.forEach(o=>o.lines.forEach(l=>{if(eventDate(o,l)===key)items.push({o,l});}));
  html+=`<div class="day ${inMonth?'':'muted'} ${key===selectedDate?'selected':''} ${key===iso(today)?'today':''}" data-day="${key}"><span class="day-number">${d.getDate()}</span>${items.slice(0,3).map(({o,l})=>`<span class="event" style="background:${supplier(o.supplierId).color}">${esc(supplier(o.supplierId).name)} · ${esc(l.model||l.type||'Ordine')}</span>`).join('')}${items.length>3?`<small>+${items.length-3}</small>`:''}</div>`;
  d.setDate(d.getDate()+1);
 }
 $('calendarGrid').innerHTML=html;
 document.querySelectorAll('[data-day]').forEach(el=>el.onclick=()=>{selectedDate=el.dataset.day;renderCalendar();openDayOrdersModal();});
 $('selectedDateTitle').textContent='Lenti ordinate · '+new Date(selectedDate+'T12:00:00').toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const todays=[];
 db.orders.forEach(o=>o.lines.forEach((l,index)=>{if(eventDate(o,l)===selectedDate)todays.push({o,l,index});}));
 const eye=(l,p)=>{const vals=[['Sfera',l[p+'Sphere']],['Cilindro',l[p+'Cylinder']],['Asse',l[p+'Axis']?l[p+'Axis']+'°':''],['Indice',l[p+'Index']],['ADD',l[p+'Add']]];return vals.filter(x=>x[1]!==undefined&&x[1]!==null&&String(x[1])!=='').map(x=>`${x[0]} ${esc(x[1])}`).join(' · ')||'—';};
 $('dayOrders').innerHTML=todays.length?`<div class="day-lens-list">${todays.map(({o,l,index})=>{
  const sup=supplier(o.supplierId),st=statusOf(o),treatment=[l.treatment,l.treatment==='Fotocromatico'?(l.photoColor==='Altro'?l.photoColorCustom:l.photoColor):''].filter(Boolean).join(' · ');
  return `<article class="day-lens-card" style="--supplier-color:${sup.color}">
   <div class="day-lens-top"><div><strong>${esc(sup.name)}</strong><span class="day-lens-model">${esc(l.model||l.type||'Lente senza modello')}</span></div><span class="status ${statusClass(st)}">${esc(st)}</span></div>
   <div class="day-lens-details"><span><b>Tipo:</b> ${esc(l.type||'—')}</span><span><b>Materiale:</b> ${esc(l.material||'—')}</span><span><b>Trattamento:</b> ${esc(treatment||'—')}</span><span><b>Quantità:</b> ${Number(l.qty||1)}</span><span><b>Arrivate:</b> ${Number(l.arrived||0)}${l.arrivalActual?' · '+new Date(l.arrivalActual+'T12:00:00').toLocaleDateString('it-IT'):''}</span>${l.notes?`<span><b>Note:</b> ${esc(l.notes)}</span>`:''}</div>
   <div class="day-lens-prescription"><div><b>OD:</b> ${eye(l,'od')}</div><div><b>OS:</b> ${eye(l,'os')}</div></div>
   ${o.reference?`<div class="meta">Rif. ordine: ${esc(o.reference)}</div>`:''}
   <div class="card-actions"><button class="mini-btn" data-edit="${o.id}">Apri ordine completo</button></div>
  </article>`;
 }).join('')}</div>`:'<div class="empty">Nessuna lente in questa data.</div>';
 bindCards($('dayOrders'));
}
function powerOptions(min,max,step,current){
 const values=[];
 for(let n=min*4;n<=max*4;n++)values.push((n/4).toFixed(2));
 const opts=['<option value="">— Seleziona —</option>',...values.map(v=>`<option value="${v}" ${String(current??'')===v?'selected':''}>${Number(v)>0?'+':''}${v}</option>`)];
 return opts.join('');
}
function axisOptions(current){
 const opts=['<option value="">—</option>'];
 for(let n=1;n<=180;n++)opts.push(`<option value="${n}" ${String(current??'')===String(n)?'selected':''}>${n}°</option>`);
 return opts.join('');
}
function eyePrescription(prefix,label,data){
 const indices=['1.50','1.56','1.60','1.67','1.74','1.76'];
 const indexOptions='<option value="">— Seleziona —</option>'+indices.map(v=>`<option value="${v}" ${String(data[prefix+'Index']||'')===v?'selected':''}>${v}</option>`).join('');
 return `<div class="prescription-eye"><h4>${label}</h4><div class="prescription-grid">
 <label>Sfera<select data-k="${prefix}Sphere">${powerOptions(-20,20,.25,data[prefix+'Sphere'])}</select></label>
 <label>Cilindro<select data-k="${prefix}Cylinder">${powerOptions(-6,6,.25,data[prefix+'Cylinder'])}</select></label>
 <label>Asse<select data-k="${prefix}Axis">${axisOptions(data[prefix+'Axis'])}</select></label>
 <label>Indice<select data-k="${prefix}Index">${indexOptions}</select></label><label>ADD<input data-k="${prefix}Add" type="number" step="0.25" value="${esc(data[prefix+'Add']??'')}" placeholder="Es. 2.00"></label>
 </div></div>`;
}
function choiceOptions(values,current){
 const list=[...values];
 if(current && !list.includes(current))list.push(current);
 return `<option value="">— Seleziona —</option>`+list.map(v=>`<option value="${esc(v)}" ${current===v?'selected':''}>${esc(v)}</option>`).join('');
}
function addLine(data={}){
 const wrap=document.createElement('div');wrap.className='line-item';wrap.dataset.lineId=data.id||uid();
 wrap.innerHTML=`<div class="line-grid"><label>Tipo lente<select data-k="type">${choiceOptions(['Monofocale','Progressiva','Bifocale','Office'],data.type||'')}</select></label><label>Marca / modello<input data-k="model" value="${esc(data.model||'')}"></label><label>Materiale<select data-k="material">${choiceOptions(['Resina','Vetro'],data.material||'')}</select></label><label>Trattamento<select data-k="treatment">${choiceOptions(['Antiriflesso','Luce blu','Non trattata','Fotocromatico'],data.treatment||'')}</select></label><label class="photo-color-field">Colore fotocromatico<select data-k="photoColor">${choiceOptions(['Grigio','Marrone','Verde','Altro'],data.photoColor||'')}</select><input data-k="photoColorCustom" placeholder="Specifica il colore" value="${esc(data.photoColorCustom||'')}" style="margin-top:6px"></label><label>Quantità<input data-k="qty" type="number" min="1" value="${Number(data.qty||1)}"></label><label>Arrivate<input data-k="arrived" type="number" min="0" value="${Number(data.arrived||0)}"></label></div>
 <div class="prescription-block"><div class="prescription-title"><strong>Valori delle lenti</strong><small>Compila separatamente OD e OS</small></div><div class="prescription-eyes">${eyePrescription('od','Occhio destro (OD)',data)}${eyePrescription('os','Occhio sinistro (OS)',data)}</div><div class="prescription-actions"><button type="button" class="secondary small copy-od-os">Copia OD → OS</button></div><p class="prescription-help">Sfera: da −20,00 a +20,00. Cilindro: da −6,00 a +6,00. Passo 0,25. Asse: da 1° a 180°. Indici disponibili: 1.50, 1.56, 1.60, 1.67, 1.74, 1.76. Per progressive, bifocali e Office, inserisci l'asse quando è presente il cilindro; per le monofocali è facoltativo.</p></div>
 <div class="line-foot"><label>Data arrivo effettiva <input data-k="arrivalActual" type="date" value="${data.arrivalActual||''}"></label><button type="button" class="mini-btn remove-line">Rimuovi riga</button></div><label style="margin-top:10px">Note riga<input data-k="notes" value="${esc(data.notes||'')}"></label>`;
 wrap.querySelector('.remove-line').onclick=()=>{if($('orderLines').children.length>1)wrap.remove();else alert('Un ordine deve contenere almeno una riga.');};
 wrap.querySelector('.copy-od-os').onclick=()=>{['Sphere','Cylinder','Axis','Index','Add'].forEach(k=>{const from=wrap.querySelector(`[data-k=\"od${k}\"]`),to=wrap.querySelector(`[data-k=\"os${k}\"]`);if(from&&to)to.value=from.value;});};
 const treatment=wrap.querySelector('[data-k="treatment"]'), colorField=wrap.querySelector('.photo-color-field');
 const syncPhotoColor=()=>{colorField.style.display=treatment.value==='Fotocromatico'?'block':'none';};
 treatment.addEventListener('change',syncPhotoColor);syncPhotoColor();
 const photoColor=wrap.querySelector('[data-k="photoColor"]'), customColor=wrap.querySelector('[data-k="photoColorCustom"]');
 const syncCustomColor=()=>{customColor.style.display=photoColor.value==='Altro'?'block':'none';};
 photoColor.addEventListener('change',syncCustomColor);syncCustomColor();
 $('orderLines').append(wrap);
}
function readLines(){return [...$('orderLines').children].map(el=>{const x={id:el.dataset.lineId};el.querySelectorAll('[data-k]').forEach(i=>x[i.dataset.k]=i.type==='number'?Number(i.value):i.value);return x;});}
function openOrder(o){$('orderForm').reset();$('orderId').value=o?.id||'';$('orderDialogTitle').textContent=o?'Modifica ordine':'Nuovo ordine';$('orderDate').value=o?.date||iso(today);$('orderSupplier').innerHTML=db.suppliers.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');$('orderSupplier').value=o?.supplierId||db.suppliers[0]?.id||'';$('reference').value=o?.reference||'';$('orderStatus').value=o?.status||'Da inviare';$('orderNotes').value=o?.notes||'';$('orderLines').innerHTML='';(o?.lines||[{}]).forEach(addLine);$('orderDialog').showModal();}
function editOrder(id){openOrder(db.orders.find(o=>o.id===id));}
function log(o,msg,details={}){o.history=o.history||[];o.history.push({at:new Date().toISOString(),message:msg,...details});}
function orderSnapshot(o){return JSON.parse(JSON.stringify({date:o.date,supplierId:o.supplierId,reference:o.reference,status:o.status,notes:o.notes,lines:o.lines||[]}));}
function showHistory(id){
 const o=db.orders.find(x=>x.id===id);if(!o)return;
 const entries=[...(o.history||[])].reverse();
 $('historyDialogTitle').textContent='Cronologia · '+supplier(o.supplierId).name+' · '+orderTitle(o);
 $('historyContent').innerHTML=entries.length?entries.map(ev=>{
  const when=new Date(ev.at).toLocaleString('it-IT');
  const before=ev.before?`<div class="history-snapshot"><strong>Prima</strong><p>${esc(snapshotText(ev.before))}</p></div>`:'';
  const after=ev.after?`<div class="history-snapshot"><strong>Dopo</strong><p>${esc(snapshotText(ev.after))}</p></div>`:'';
  return `<article class="history-entry"><strong>${esc(ev.message||'Evento')}</strong><time>${esc(when)}</time>${before}${after}</article>`;
 }).join(''):'<p class="meta">Nessun evento registrato.</p>';
 $('historyDialog').showModal();
}
function snapshotText(s){
 const lines=(s.lines||[]).map((l,i)=>`Riga ${i+1}: ${l.type||'—'} · ${l.model||'—'} · ${l.material||'—'} · ${l.treatment||'—'} · quantità ${l.qty??1}, arrivate ${l.arrived??0}${l.arrivalActual?', arrivo '+l.arrivalActual:''}`).join('\\n');
 return `Data: ${s.date||'—'}\\nFornitore: ${supplier(s.supplierId).name}\\nRiferimento: ${s.reference||'—'}\\nStato: ${s.status||'—'}\\nNote: ${s.notes||'—'}\\n${lines}`;
}
function saveOrder(e){e.preventDefault();const id=$('orderId').value,old=db.orders.find(o=>o.id===id),before=old?orderSnapshot(old):null,o=old||{id:uid(),history:[],refits:[]};Object.assign(o,{date:$('orderDate').value,supplierId:$('orderSupplier').value,reference:$('reference').value.trim(),status:$('orderStatus').value,notes:$('orderNotes').value.trim(),lines:readLines()});if(o.lines.some(l=>l.arrived>l.qty)){alert('Le quantità arrivate non possono superare la quantità ordinata.');return;}if(o.lines.some(l=>l.type!=='Monofocale'&&(!String(l.odAdd??'').trim()||!String(l.osAdd??'').trim()))){alert('Per progressive, bifocali e Office, indica l’ADD per entrambi gli occhi.');return;}if(o.lines.some(l=>l.type!=='Monofocale'&&Number(l.odCylinder||0)!==0&&!l.odAxis||l.type!=='Monofocale'&&Number(l.osCylinder||0)!==0&&!l.osAxis)){alert('Per progressive, bifocali e Office, indica l’asse quando è presente un cilindro diverso da zero.');return;}if(o.lines.some(l=>l.treatment==='Fotocromatico'&&(!l.photoColor||(l.photoColor==='Altro'&&!String(l.photoColorCustom||'').trim())))){alert('Se scegli Fotocromatico, indica anche il colore.');return;}if(old)log(o,'Scheda ordine modificata',{before,after:orderSnapshot(o)});else log(o,'Ordine creato',{after:orderSnapshot(o)});if(!old)db.orders.push(o);save();$('orderDialog').close();renderAll();}
function cancelOrder(id){const o=db.orders.find(x=>x.id===id);if(!o||!confirm('Annullare questo ordine? Sarà conservato nello storico, non eliminato.'))return;o.status='Annullato';log(o,'Ordine annullato');save();renderAll();if(selectedSupplier)showSupplier(selectedSupplier);}
function deleteOrder(id){const o=db.orders.find(x=>x.id===id);if(!o)return;const ok=confirm('ELIMINAZIONE DEFINITIVA\\n\\nVuoi eliminare questo ordine dall’archivio? Questa operazione non può essere annullata. Se vuoi conservarne traccia, usa invece “Annulla ordine”.');if(!ok)return;db.orders=db.orders.filter(x=>x.id!==id);save();renderAll();if(selectedSupplier)showSupplier(selectedSupplier);}
function openRefit(id){const o=db.orders.find(x=>x.id===id);$('refitOrderId').value=id;$('refitLineId').value=o.lines[0]?.id||'';$('refitReason').value='';$('refitRecognized').value='unknown';$('refitDialog').showModal();}
function saveRefit(e){e.preventDefault();const o=db.orders.find(x=>x.id===$('refitOrderId').value);if(!o)return;o.refits=o.refits||[];o.refits.push({id:uid(),lineId:$('refitLineId').value,reason:$('refitReason').value.trim(),recognized:$('refitRecognized').value,createdAt:new Date().toISOString()});o.status='Rifacimento / problema';log(o,'Rifacimento registrato: '+$('refitReason').value.trim());save();$('refitDialog').close();renderAll();}
function renderSupplierSelect(){ $('orderSupplier').innerHTML=db.suppliers.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');}
function switchView(name){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===name));document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));$(name+'View').classList.add('active');}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
if($('dashboardNewOrder'))$('dashboardNewOrder').onclick=()=>openOrder();
$('newOrderBtn').onclick=()=>openOrder();$('closeHistoryDialog').onclick=()=>$('historyDialog').close();$('closeOrderDialog').onclick=$('cancelOrderBtn').onclick=()=>$('orderDialog').close();$('orderForm').onsubmit=saveOrder;$('addLineBtn').onclick=()=>addLine();
$('closeRefitDialog').onclick=$('cancelRefitBtn').onclick=()=>$('refitDialog').close();$('refitForm').onsubmit=saveRefit;
$('calendarMode').onchange=e=>{calendarMode=e.target.value;renderCalendar();};$('monthMode').onclick=()=>{calendarView='month';$('monthMode').classList.add('selected');$('weekMode').classList.remove('selected');renderCalendar();};$('weekMode').onclick=()=>{calendarView='week';$('weekMode').classList.add('selected');$('monthMode').classList.remove('selected');renderCalendar();};$('prevPeriod').onclick=()=>{calendarDate.setDate(1);calendarDate.setMonth(calendarDate.getMonth()+(calendarView==='month'?-1:-1));renderCalendar();};$('nextPeriod').onclick=()=>{calendarDate.setDate(1);calendarDate.setMonth(calendarDate.getMonth()+1);renderCalendar();};$('todayBtn').onclick=()=>{calendarDate=new Date(today.getFullYear(),today.getMonth(),1);selectedDate=iso(today);renderCalendar();};
['searchInput','supplierFilter','statusFilter','fromDate','toDate'].forEach(id=>$(id).addEventListener('input',renderOrders));
$('addSupplierBtn').onclick=()=>$('supplierDialog').showModal();$('closeSupplierDialog').onclick=$('cancelSupplierBtn').onclick=()=>$('supplierDialog').close();$('supplierForm').onsubmit=e=>{e.preventDefault();const name=$('supplierName').value.trim();if(db.suppliers.some(s=>s.name.toLowerCase()===name.toLowerCase())){alert('Questo fornitore esiste già.');return;}db.suppliers.push({id:uid(),name,color:$('supplierColor').value});save();$('supplierDialog').close();$('supplierForm').reset();renderAll();};
$('backupBtn').onclick=()=>download('ottica-order-manager-backup-'+iso(today)+'.json',JSON.stringify({format:'OtticaOrderManager',version:1,exportedAt:new Date().toISOString(),data:db},null,2),'application/json');
$('restoreInput').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  if(f.size>20*1024*1024)throw Error('Il file supera il limite di 20 MB.');
  const parsed=JSON.parse(await f.text()),incoming=parsed.data||parsed;
  if(!incoming||!Array.isArray(incoming.orders)||!Array.isArray(incoming.suppliers))throw Error('Struttura del backup non riconosciuta.');
  if(!incoming.orders.every(o=>o&&typeof o==='object'&&Array.isArray(o.lines)))throw Error('Il backup contiene ordini non validi.');
  if(!incoming.suppliers.every(s=>s&&typeof s==='object'&&s.id&&s.name))throw Error('Il backup contiene fornitori non validi.');
  if(!confirm('Prima del ripristino verrà scaricata una copia di sicurezza dei dati attualmente presenti. Poi il backup selezionato sostituirà gli ordini e i fornitori su questo dispositivo. Vuoi continuare?'))return;
  const safetyCopy={format:'OtticaOrderManager',version:1,exportedAt:new Date().toISOString(),data:db};
  download('ottica-backup-prima-del-ripristino-'+iso(new Date())+'.json',JSON.stringify(safetyCopy,null,2),'application/json');
  db=incoming;save();renderAll();alert('Backup ripristinato correttamente. È stata anche scaricata una copia dei dati precedenti.');
 }catch(err){alert('Ripristino non eseguito: '+(err.message||'file di backup non valido.'));}
 finally{e.target.value='';}
};
$('exportCsvBtn').onclick=()=>{const rows=[['Data ordine','Fornitore','Riferimento','Stato','Tipo','Modello','Materiale','Trattamento','Quantità','Arrivate','Arrivo effettivo','Note']];db.orders.forEach(o=>o.lines.forEach(l=>rows.push([o.date,supplier(o.supplierId).name,o.reference,statusOf(o),l.type,l.model,l.material,l.treatment,l.qty,l.arrived,l.arrivalActual,l.notes])));const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');download('ottica-ordini-'+iso(today)+'.csv','\ufeff'+csv,'text/csv;charset=utf-8');};
function download(name,data,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
if('serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
renderAll();save();
})();