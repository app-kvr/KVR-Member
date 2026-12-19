/* ===== หน้าข้อมูลฉัน ===== */
function tabMe(){
  return `
  <div class="card"><div class="prof"><div class="av">${esc(me.name.trim().charAt(0))}</div><div><div class="nm">${esc(me.name)}</div><div class="lbl">${me.no} · สมัคร ${esc(me.reg||'-')}</div></div></div>
    <div style="margin-top:8px">
      <div class="kv"><span>เบอร์โทร</span><b>${esc(me.phone)}</b></div>
      <div class="kv"><span>เลขบัตร ปชช.</span><b>${maskCid(me.cid)}</b></div>
      <div class="kv"><span>ที่อยู่</span><b>${addr()}</b></div>
      <div class="kv"><span>ยินยอมข้อมูลเมื่อ</span><b>${esc(me.consent||'—')}</b></div>
    </div>
  </div>
  <div class="two mb10"><button class="btn out" onclick="editProfile()">✏️ แก้ไขข้อมูล</button><button class="btn out" onclick="changePin()">🔑 ${me.pin?'เปลี่ยน':'ตั้ง'} PIN</button></div>
  <details class="card"><summary>🔒 ความเป็นส่วนตัว</summary>
    <div class="priv" style="padding-top:8px">ข้อมูลใช้เพื่อสะสมแต้มและให้บริการสมาชิกเท่านั้น คุณขอดู แก้ไข รับสำเนา หรือลบได้ตลอด</div>
    <button class="btn out mb10" onclick="exportData()">📥 ดาวน์โหลดข้อมูลของฉัน</button>
    <button class="btn redout" onclick="deleteAccount()">🗑 ลบบัญชีและข้อมูลทั้งหมด</button>
  </details>
  <button class="btn out" onclick="logout()">ออกจากระบบ</button>`;
}
function openP(html){document.getElementById('pBody').innerHTML=html;document.getElementById('psheet').classList.add('on')}
function closeP(){document.getElementById('psheet').classList.remove('on')}
function editProfile(){
  openP(`<h2>✏️ แก้ไขข้อมูลส่วนตัว</h2>
  <div class="lbl">ชื่อ–นามสกุล</div><input class="tx" id="eName" maxlength="60" value="${esc(me.name)}">
  <div class="lbl">เบอร์โทร</div><input class="tx" id="ePhone" inputmode="numeric" maxlength="10" value="${esc(me.phone)}">
  <div class="lbl">เลขบัตรประชาชน ${me.cid?'(ถ้าไม่แก้ ให้เว้นว่าง)':''}</div><input class="tx" id="eCid" inputmode="numeric" maxlength="13" placeholder="${me.cid?maskCid(me.cid):'13 หลัก'}">
  <div class="two"><div><div class="lbl">ตำบล</div><input class="tx" id="eTb" value="${esc(me.tambon==='-'?'':me.tambon)}"></div><div><div class="lbl">อำเภอ</div><input class="tx" id="eAm" value="${esc(me.amphoe==='-'?'':me.amphoe)}"></div></div>
  <div class="lbl">จังหวัด</div><input class="tx" id="ePv" value="${esc(me.province||'')}">
  <button class="btn mb10" onclick="saveProfile()">บันทึก</button><button class="btn out" onclick="closeP()">ยกเลิก</button>`);
}
async function saveProfile(){
  const name=val('eName'),ph=dg('ePhone'),cid=dg('eCid');
  if(!name)return toast('กรุณากรอกชื่อ');
  if(ph.length!==10)return toast('เบอร์โทรต้องมี 10 หลัก');
  if(cid&&!cidOk(cid))return toast('เลขบัตรประชาชนไม่ถูกต้อง');
  await cloud.member('phone',ph);
  if(rd().members.some(x=>x.phone===ph&&x.no!==me.no))return toast('เบอร์นี้ถูกใช้โดยสมาชิกอื่นแล้ว');
  mut(m=>{m.name=name;m.phone=ph;if(cid)m.cid=cid;m.tambon=val('eTb')||'-';m.amphoe=val('eAm')||'-';m.province=val('ePv')||'-'});
  closeP();renderHome();toast('✅ บันทึกข้อมูลแล้ว');
}
function changePin(){
  openP(`<h2>🔑 ${me.pin?'เปลี่ยน':'ตั้ง'} PIN</h2>
  ${me.pin?'<div class="lbl">PIN เดิม</div><input class="tx" id="pOld" type="password" inputmode="numeric" maxlength="4">':''}
  <div class="lbl">PIN ใหม่ 4 หลัก</div><input class="tx" id="pNew" type="password" inputmode="numeric" maxlength="4">
  <div class="lbl">ยืนยัน PIN ใหม่</div><input class="tx" id="pNew2" type="password" inputmode="numeric" maxlength="4">
  <button class="btn mb10" onclick="savePin()">บันทึก</button><button class="btn out" onclick="closeP()">ยกเลิก</button>`);
}
function savePin(){
  const o=document.getElementById('pOld'),n=document.getElementById('pNew').value,n2=document.getElementById('pNew2').value;
  if(me.pin&&hp(o.value)!==me.pin)return toast('PIN เดิมไม่ถูกต้อง');
  if(!/^\d{4}$/.test(n))return toast('PIN ต้องเป็นตัวเลข 4 หลัก');
  if(n!==n2)return toast('PIN ใหม่ทั้งสองช่องไม่ตรงกัน');
  mut(m=>{m.pin=hp(n)});closeP();renderHome();toast('✅ เปลี่ยน PIN แล้ว');
}
function exportData(){
  const o=JSON.parse(JSON.stringify(me));delete o.pin;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));
  a.download='kvr-'+me.no+'.json';document.body.appendChild(a);a.click();a.remove();
  toast('📥 ดาวน์โหลดข้อมูลแล้ว');
}
function deleteAccount(){
  ask('ลบบัญชีและข้อมูลทั้งหมด?','แต้ม ประวัติ และแปลงนาจะหายถาวร กู้คืนไม่ได้',()=>{
    let ok=true;
    if(me.pin){const p=prompt('ใส่ PIN เพื่อยืนยันการลบ');ok=p!==null&&hp(p)===me.pin;if(!ok)return toast('PIN ไม่ถูกต้อง ยกเลิกการลบ')}
    const d=rd(),no=me.no;
    d.members=d.members.filter(x=>x.no!==no);d.logs=(d.logs||[]).filter(l=>l.no!==no);wr(d);
    try{localStorage.removeItem(CURK)}catch(e){}
    authMode='login';cur='home';loadAll();renderHome();toast('ลบบัญชีและข้อมูลแล้ว');
  },'🗑 ลบถาวร','ไม่ลบ');
}
