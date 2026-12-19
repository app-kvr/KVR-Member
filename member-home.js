/* ===== หน้าแรก / แต้ม ===== */
function gate(){return `<div class="card" style="text-align:center;padding:26px 16px"><div style="font-size:60px">🌾</div><div style="font-size:24px;font-weight:800;margin:6px 0">ลงข้อมูลแปลงนาก่อน</div><div class="lbl" style="margin-bottom:16px">เพิ่มแปลงนาอย่างน้อย 1 แปลง<br>จึงจะดูแต้มและรางวัลได้</div><button class="btn" onclick="go('home');openMap()">🗺️ ไปเพิ่มแปลงนา</button></div>`}
function tabHome(){
  const tot=plots.reduce((s,p)=>s+p.rai,0);
  return `
  <div class="mh"><div class="mhr"><div><div class="lg">KVR · บัตรสมาชิก</div><div class="nm">${esc(me.name)}</div><div class="no">${me.no}</div><div class="ad">${addr()}</div></div><div class="qr" id="qrSm" onclick="openQR()"></div></div></div>
  <div class="card"><div class="ch"><span>🌾 แปลงนาของฉัน</span>${plots.length?`<small>${plots.length} แปลง · ${tot.toFixed(2)} ไร่</small>`:''}</div>
    ${plots.length?plots.map(p=>`<div class="pr" onclick="openMap('${p.id}')"><div class="pn"><b>${esc(p.name)}</b><span>${esc(p.rice||'')} · <b>${p.rai.toFixed(2)} ไร่</b></span></div><span class="pe">✏️</span><button class="ib red" onclick="event.stopPropagation();rmPlot('${p.id}')" aria-label="ลบ">🗑</button></div>`).join('')
    :'<div class="empty"><div class="e">🗺️</div>ยังไม่มีแปลงนา</div>'}
  </div>
  <button class="btn" onclick="openMap()">➕ เพิ่มแปลงนา</button>
  ${delSec()}`;
}
function delSec(){
  const d=PL.filter(p=>p.del).sort((a,b)=>b.del-a.del);if(!d.length)return '';
  return `<details class="card" style="margin-top:10px;background:#F7F4EC"><summary>🗑 แปลงที่ลบแล้ว (${d.length})</summary><div class="lbl" style="margin:4px 0">ข้อมูลยังอยู่ ไม่นับไร่รวม</div>`+d.map(p=>{const t=new Date(p.del);return `<div class="pr"><div class="pn"><b>${esc(p.name)}</b><span>${p.rai.toFixed(2)} ไร่ · ลบ ${t.getDate()} ${MON[t.getMonth()]} ${t.getFullYear()+543}</span></div><button class="ib gr" onclick="restorePlot('${p.id}')">↩️ กู้คืน</button></div>`}).join('')+'</details>';
}
function setYear(y){yr=y;anim=true;renderHome()}
function setMetric(m){met=m;anim=true;renderHome()}
const unit=()=>met==='kg'?'กก.':'บาท';
function salesCard(){
  if(!SALES.length)return `<div class="card"><div style="font-size:20px;font-weight:800">📊 ประวัติการขายข้าว</div><div class="empty"><div class="e">🧾</div>ยังไม่มีรายการขาย</div></div>`;
  const yAsc=YEARS.slice().reverse();
  const tot=(y,k)=>SALES.filter(x=>x.d.startsWith(y)).reduce((s,x)=>s+x[k],0);
  const yv=yAsc.map(y=>tot(y,met)),yMax=Math.max(...yv,1);
  const l=SALES.filter(x=>x.d.startsWith(yr)).sort((a,b)=>b.d.localeCompare(a.d));
  const prev=tot(String(+yr-1),met),c=tot(yr,met);
  const pct=prev?Math.round((c-prev)/prev*100):null;
  return `<div class="card">
    <div style="font-size:20px;font-weight:800">📊 ประวัติการขายข้าว</div>
    <div class="mt" style="margin-top:12px"><button class="${met==='amt'?'on':''}" onclick="setMetric('amt')">💰 ยอดเงิน (บาท)</button><button class="${met==='kg'?'on':''}" onclick="setMetric('kg')">⚖️ น้ำหนัก (กก.)</button></div>
    <div class="chh">แตะแท่งเพื่อเลือกปี</div>
    <div class="${anim?'an':''}"><div class="ych">${yAsc.map((y,i)=>`<button class="yb ${y===yr?'on':''}" onclick="setYear('${y}')"><span class="v">${fm(yv[i])}</span><div class="c" style="height:${Math.max(6,yv[i]/yMax*100)}px"></div></button>`).join('')}</div>
    <div class="yl">${yAsc.map(y=>`<div class="${y===yr?'on':''}">${y}</div>`).join('')}</div></div>
    <div class="ch" style="margin-top:14px"><span>รายการขายปี ${yr}</span>${pct===null?'':`<span class="tag ${pct>=0?'up':'dn'}">${pct>=0?'▲':'▼'} ${Math.abs(pct)}% จากปีก่อน</span>`}</div>
    <div>${l.map(x=>{const[y,m,d]=x.d.split('-');return `<div class="sale"><span style="font-size:26px">🧾</span><div><div class="d">${+d} ${MON[m-1]} ${y}</div><div class="lbl" style="font-size:15px">${esc(x.r||'')} · ${fm(x.kg)} กก. · ${esc(x.t||'')}</div></div><div class="m">${fm(x.amt)} ฿</div></div>`}).join('')}</div>
  </div>`;
}
function tabPts(){
  return `
  <div class="hero2"><div><small>แต้มคงเหลือ</small><div class="v">${fm(me.pts)}</div></div><div class="hs">ขาย ${KG_PER_POINT} กก.<b>= 1 แต้ม</b></div></div>
  <div class="card"><div class="ch"><span>🎁 แลกรางวัล</span></div>
    <div class="tip">แจ้งพนักงานที่โรงสี แสดง QR หรือบอกเบอร์โทร พนักงานจะแลกและหักแต้มให้</div>
    ${REWARDS.map(r=>{const mx=Math.min(Math.floor(me.pts/r.p),r.st),ok=mx>0;return `<div class="rw"><div class="ic">${r.ic}</div><div><div style="font-weight:800;font-size:18px">${r.n}</div><div class="lbl" style="font-size:15px">${fm(r.p)} แต้ม/ชิ้น</div></div><div style="margin-left:auto;text-align:right;font-weight:800;font-size:16px;color:${ok?'var(--g2)':'var(--ink2)'};line-height:1.3">${r.st<=0?'หมดแล้ว':ok?'✅ แลกได้<br>สูงสุด '+mx+' ชิ้น':'ขาดอีก<br>'+fm(r.p-me.pts)+' แต้ม'}</div></div>`}).join('')}
  </div>
  ${salesCard()}
  <details class="card"><summary>🧾 ประวัติแต้ม (${ledger.length})</summary>${ledger.map(l=>`<div class="led"><div><b>${esc(l.t)}</b><div class="lbl" style="font-size:15px">${esc(l.d)} · ${esc(l.ref)}</div></div><div class="p ${l.s>0?'plus':'minus'}">${l.s>0?'+':'−'}${fm(l.p)}</div></div>`).join('')}</details>`;
}
function mkQR(el,size){if(!el)return;el.innerHTML='';try{new QRCode(el,{text:'KVR:'+me.no,width:size,height:size,colorDark:'#1B4A38'})}catch(e){el.innerHTML='<b>'+me.no+'</b>'}}
function openQR(){document.getElementById('qrNo').textContent=me.no;mkQR(document.getElementById('qrBig'),220);document.getElementById('qrOv').classList.add('on')}
