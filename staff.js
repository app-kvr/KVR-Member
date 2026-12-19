/* แอปพนักงาน — อ่าน/เขียนฐานข้อมูลกลางเดียวกับแอปสมาชิก (core.js) */
const STAFF='พนักงาน 01';           // ของจริงให้ล็อกอินพนักงานแต่ละคน
const $=id=>document.getElementById(id),show=(id,v)=>$(id).classList.toggle('hide',!v);
const digits=id=>$(id||'q').value.replace(/\D/g,'');
let cur=null,via='',qty=[],rice=RICE[0];
const fresh=()=>cur&&rd().members.find(m=>m.no===cur.no)||cur;
async function sync(){if(cur){await cloud.member('no',cur.no);cur=fresh()}}

/* ----- ค้นหา / เลือกสมาชิก ----- */
function nf(msg,reg){$('nf').textContent=msg||'';show('nf',!!msg);show('regB',!!reg)}
async function find(){
  const d=digits();
  if(d.length!==10&&d.length!==13)return nf('ใส่เบอร์ 10 หลัก หรือเลขบัตร 13 หลัก');
  await cloud.member(d.length===10?'phone':'cid',d);
  const m=rd().members.find(x=>d.length===10?x.phone===d:x.cid===d);
  m?pick(m,d.length===10?'เบอร์โทร':'เลขบัตร'):nf('ไม่พบสมาชิกนี้ ตรวจเลขอีกครั้ง หรือสมัครใหม่',true);
}
async function onScan(txt){
  stopScan();if(navigator.vibrate)navigator.vibrate(150);
  const no=txt.startsWith('KVR:')?txt.slice(4):txt;
  await cloud.member('no',no);const m=rd().members.find(x=>x.no===no);
  m?pick(m,'สแกน QR'):nf('QR นี้ไม่ใช่ของสมาชิก KVR หรือไม่พบในระบบ');
}
function pick(m,v){
  cur=m;via=v;qty=[];rice=RICE[0];setMode('add');
  $('mName').textContent=m.name;
  $('mSub').textContent=m.no+' · ต.'+(m.tambon||'-')+' · โทร '+m.phone.slice(0,3)+'-XXX-'+m.phone.slice(6);
  paint();['kg','pr','tk'].forEach(i=>$(i).value='');calc();chips();
  show('s1',false);show('sR',false);show('s2',true);show('s3',false);
}
const paint=()=>{$('mPts').textContent=fm(cur.pts)+' แต้ม'};
function reset(){
  cur=null;setMode('add');$('q').value='';nf();
  ['s2','s3','sR'].forEach(i=>show(i,false));show('s1',true);
}

/* ----- สมัครสมาชิกใหม่ (PIN ให้สมาชิกตั้งเองในแอปสมาชิก) ----- */
function showReg(){
  const d=digits();
  $('rName').value='';$('rPhone').value=d.length===10?d:'';$('rCid').value=d.length===13?d:'';$('rOk').checked=false;
  show('s1',false);show('sR',true);
}
async function register(){
  const name=$('rName').value.trim(),phone=digits('rPhone'),cid=digits('rCid');
  if(!name)return toast('กรุณากรอกชื่อ–นามสกุล');
  if(phone.length!==10)return toast('เบอร์โทรต้องมี 10 หลัก');
  if(cid&&!cidOk(cid))return toast('เลขบัตรประชาชนไม่ถูกต้อง');
  if(!$('rOk').checked)return toast('ต้องให้สมาชิกยินยอมการเก็บข้อมูลก่อน');
  await cloud.member('phone',phone);await cloud.lastNo();
  let m=null;
  mutDB(d=>{if(!d.members.some(x=>x.phone===phone))m=newMember(d,{phone,cid,name})});
  if(!m)return toast('เบอร์นี้เป็นสมาชิกแล้ว ให้ค้นหาด้วยเบอร์');
  pick(m,'สมัครใหม่');toast('🎉 สมัครสำเร็จ '+m.no);
}

/* ----- โหมด เพิ่มแต้ม / แลกรางวัล ----- */
function setMode(m){
  $('tAdd').classList.toggle('on',m==='add');$('tRd').classList.toggle('on',m==='rd');
  show('addBox',m==='add');show('rdBox',m==='rd');if(m==='rd'){renderRd();if(cloud.on)Promise.all([cloud.rewards(),sync()]).then(renderRd)}
}
/* บันทึกรายการ: แก้ข้อมูลสมาชิก (+ฐาน) และลงบันทึกประจำวัน ในครั้งเดียว คืนค่าแต้มล่าสุด */
function commit(editMember,editDb,log){
  let pts=null;
  mutDB(d=>{
    const m=d.members.find(x=>x.no===cur.no);if(!m)return;
    m.ledger=m.ledger||[];m.sales=m.sales||[];
    editMember(m);if(editDb)editDb(d);pts=m.pts;
    d.logs=[{no:m.no,name:m.name,by:STAFF,via,ts:Date.now(),...log},...(d.logs||[])].slice(0,300);
  });
  if(pts===null)toast('ไม่พบสมาชิกนี้แล้ว');
  return pts;
}
function done(t,s){$('okT').textContent=t;$('okS').textContent=s;show('s2',false);show('s3',true);renderLogs()}
const confirmGo=(q,sub,fn)=>ask(q,sub,fn,'✅ ยืนยัน','ยกเลิก',true);

/* เพิ่มแต้มจากการขายข้าว */
function chips(){$('rice').innerHTML=RICE.map(r=>`<button class="chip ${r===rice?'on':''}" onclick="rice='${r}';chips()">${r}</button>`).join('')}
function calc(){
  const kg=+$('kg').value||0,pr=+$('pr').value||0;
  $('amt').textContent=fm(Math.round(kg*pr));$('gp').textContent=fm(Math.floor(kg/KG_PER_POINT));
}
async function add(){
  await sync();cur=fresh();
  const kg=+$('kg').value,pr=+$('pr').value,tk=$('tk').value.trim()||'-';
  if(!(kg>0))return toast('ใส่น้ำหนักข้าว (กก.)');
  if(!(pr>0))return toast('ใส่ราคาต่อ กก.');
  const pts=Math.floor(kg/KG_PER_POINT),amt=Math.round(kg*pr);
  confirmGo('เพิ่ม '+fm(pts)+' แต้ม','ให้ '+cur.name+' · '+rice+' '+fm(kg)+' กก.',()=>{
    const left=commit(m=>{m.pts+=pts;m.sales.push({t:tk,d:isoBE(),r:rice,kg,amt,pts});m.ledger.unshift({t:'ขายข้าว',ref:tk,d:thDate(),p:pts,s:1})},null,{what:'ขาย'+rice+' '+fm(kg)+' กก.',pts});
    if(left!==null)done('เพิ่ม '+fm(pts)+' แต้มแล้ว',cur.name+' · แต้มรวม '+fm(left)+' แต้ม');
  });
}

/* แลกรางวัล */
const maxQ=r=>Math.max(0,Math.min(Math.floor(cur.pts/r.p),r.st));
function chg(i,d){qty[i]+=d;renderRd()}
function renderRd(){
  cur=fresh();
  $('rdBox').innerHTML=rd().rewards.map((r,i)=>{
    const mx=maxQ(r);qty[i]=Math.min(Math.max(qty[i]||1,1),Math.max(mx,1));const n=qty[i];
    return `<div class="rw"><div class="ic">${r.ic}</div><div><b>${esc(r.n)}</b><div class="lbl">${fm(r.p)} แต้ม/ชิ้น · สต็อก ${r.st}</div>
    <div style="font-weight:800;color:${mx?'var(--g2)':'var(--red)'}">${mx?'แลกได้สูงสุด '+mx+' ชิ้น':r.st<=0?'หมดแล้ว':'แต้มไม่พอ'}</div></div>
    <div class="rwa"><button class="st" ${mx<1||n<=1?'disabled':''} onclick="chg(${i},-1)">−</button><div class="qn">${mx?n:0}</div><button class="st" ${mx<1||n>=mx?'disabled':''} onclick="chg(${i},1)">+</button>
    <button class="go" ${mx<1?'disabled':''} onclick="redeem(${i})">แลก ${n} ชิ้น<br><small>หัก ${fm(r.p*n)} แต้ม</small></button></div></div>`}).join('');
}
async function redeem(i){
  await Promise.all([cloud.rewards(),sync()]);cur=fresh();
  const r=rd().rewards[i],n=qty[i],tot=r.p*n;
  if(n<1||n>maxQ(r))return;
  confirmGo('แลก "'+r.n+'" × '+n+' ชิ้น','ให้ '+cur.name+' · หัก '+fm(tot)+' แต้ม เหลือ '+fm(cur.pts-tot)+' แต้ม',()=>{
    const left=commit(m=>{m.pts-=tot;m.ledger.unshift({t:'แลกรางวัล',ref:r.n,d:thDate(),p:tot,s:-1})},d=>{d.rewards[i].st-=n},{what:'แลก '+r.n+' × '+n,pts:-tot});
    if(left!==null){qty=[];done('หัก '+fm(tot)+' แต้มแล้ว',cur.name+' · แลก '+r.n+' × '+n+' · เหลือ '+fm(left)+' แต้ม')}
  });
}

/* ----- รายการวันนี้ ----- */
async function renderLogs(){
  const t0=new Date().setHours(0,0,0,0);await cloud.logs(t0);
  const L=(rd().logs||[]).filter(l=>l.ts>=t0).slice(0,10);
  $('logs').innerHTML=L.length?L.map(l=>`<div class="log"><span>${new Date(l.ts).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})} · ${esc(l.name)}<br><small class="lbl">${esc(l.what)} · ${esc(l.via)}</small></span><b class="${l.pts<0?'minus':'plus'}">${l.pts<0?'−':'+'}${fm(Math.abs(l.pts))}</b></div>`).join(''):'<div class="empty">ยังไม่มีรายการ</div>';
}
/* สมาชิกแก้ข้อมูล/แอปอื่นบันทึก → ตามให้ทัน */
window.addEventListener('storage',e=>{
  if(e.key!==DBK&&e.key!==null)return;
  renderLogs();if(!cur)return;cur=fresh();paint();if(!$('rdBox').classList.contains('hide'))renderRd();
});
renderLogs();
