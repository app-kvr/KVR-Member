/* ===== เข้าสู่ระบบ / สมัคร ===== */
function setAuth(m){authMode=m;renderHome();window.scrollTo(0,0)}
function loginView(){return `<div class="card" style="padding:18px 16px">
  <div style="font-size:22px;font-weight:800;margin-bottom:12px">เข้าสู่ระบบ</div>
  <div class="lbl">เบอร์โทร</div>
  <input class="tx" id="lPhone" inputmode="numeric" maxlength="10" autocomplete="tel" placeholder="0891234567">
  <div class="lbl">รหัส PIN 4 หลัก</div>
  <input class="tx" id="lPin" type="password" inputmode="numeric" maxlength="4" autocomplete="current-password" placeholder="••••" onkeydown="if(event.key==='Enter')login()">
  <button class="btn mb10" onclick="login()">เข้าสู่ระบบ</button>
  <button class="btn out" onclick="setAuth('reg')">สมัครสมาชิกใหม่</button>
  <div class="priv" style="margin-top:10px;text-align:center">ลืม PIN? ติดต่อพนักงานที่โรงสีเพื่อรีเซ็ต</div></div>`}
async function login(){
  if(Date.now()<lockUntil)return toast('ลองผิดหลายครั้ง รออีก '+Math.ceil((lockUntil-Date.now())/1000)+' วินาที');
  const ph=dg('lPhone'),pin=document.getElementById('lPin').value;
  await cloud.member('phone',ph);
  const m=rd().members.find(x=>x.phone===ph);
  if(!m||(m.pin&&m.pin!==hp(pin))){
    if(++fails>=5){lockUntil=Date.now()+30000;fails=0;return toast('ลองผิดหลายครั้ง ล็อก 30 วินาที')}
    return toast('เบอร์โทรหรือ PIN ไม่ถูกต้อง')}
  fails=0;try{localStorage.setItem(CURK,m.no)}catch(e){}
  loadAll();cur='home';renderHome();
  toast(m.pin?'ยินดีต้อนรับ '+m.name:'ยังไม่ได้ตั้ง PIN — ตั้งได้ที่แท็บ "ข้อมูลฉัน"');
}
function regView(){return `<div class="card">
  <div style="font-size:22px;font-weight:800;margin-bottom:12px">สมัครสมาชิก</div>
  <div class="lbl">ชื่อ–นามสกุล *</div><input class="tx" id="rName" maxlength="60" autocomplete="name">
  <div class="lbl">เบอร์โทร * (10 หลัก)</div><input class="tx" id="rPhone" inputmode="numeric" maxlength="10" autocomplete="tel">
  <div class="lbl">เลขบัตรประชาชน (ไม่บังคับ)</div><input class="tx" id="rCid" inputmode="numeric" maxlength="13" placeholder="13 หลัก">
  <div class="two"><div><div class="lbl">ตำบล</div><input class="tx" id="rTb"></div><div><div class="lbl">อำเภอ</div><input class="tx" id="rAm"></div></div>
  <div class="lbl">จังหวัด</div><input class="tx" id="rPv" value="ขอนแก่น">
  <div class="two"><div><div class="lbl">ตั้ง PIN 4 หลัก *</div><input class="tx" id="rPin" type="password" inputmode="numeric" maxlength="4"></div><div><div class="lbl">ยืนยัน PIN *</div><input class="tx" id="rPin2" type="password" inputmode="numeric" maxlength="4"></div></div>
  <label class="chk"><input type="checkbox" id="rOk"><span>ยินยอมให้ KVR เก็บและใช้ข้อมูลส่วนบุคคลเพื่อสะสมแต้มและให้บริการสมาชิก ดู แก้ไข ดาวน์โหลด หรือลบได้ที่หน้า "ข้อมูลฉัน"</span></label>
  <button class="btn mb10" onclick="register()">สมัครสมาชิก</button>
  <button class="btn out" onclick="setAuth('login')">กลับไปเข้าสู่ระบบ</button></div>`}
async function register(){
  const name=val('rName'),ph=dg('rPhone'),cid=dg('rCid'),pin=document.getElementById('rPin').value,pin2=document.getElementById('rPin2').value;
  if(!name)return toast('กรุณากรอกชื่อ–นามสกุล');
  if(ph.length!==10)return toast('เบอร์โทรต้องมี 10 หลัก');
  if(cid&&!cidOk(cid))return toast('เลขบัตรประชาชนไม่ถูกต้อง');
  if(!/^\d{4}$/.test(pin))return toast('PIN ต้องเป็นตัวเลข 4 หลัก');
  if(pin!==pin2)return toast('PIN ทั้งสองช่องไม่ตรงกัน');
  if(!document.getElementById('rOk').checked)return toast('กรุณาติ๊กยินยอมการเก็บข้อมูลส่วนบุคคล');
  await cloud.member('phone',ph);await cloud.lastNo();
  const d=rd();
  if(d.members.some(x=>x.phone===ph))return toast('เบอร์นี้เป็นสมาชิกแล้ว ให้เข้าสู่ระบบ');
  const {no}=newMember(d,{phone:ph,cid,pin:hp(pin),name,tambon:val('rTb')||'-',amphoe:val('rAm')||'-',province:val('rPv')||'-'});
  wr(d);try{localStorage.setItem(CURK,no)}catch(e){}
  loadAll();cur='home';renderHome();toast('🎉 สมัครสำเร็จ เลขสมาชิก '+no);
}
function logout(){try{localStorage.removeItem(CURK)}catch(e){}authMode='login';cur='home';loadAll();renderHome();toast('ออกจากระบบแล้ว')}
