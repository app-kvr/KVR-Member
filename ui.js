/* ส่วนติดต่อผู้ใช้กลาง: ข้อความแจ้งเตือน (toast) และกล่องยืนยัน (ask) */
document.body.insertAdjacentHTML('beforeend',
 '<div id="cf"><div class="cfb"><div class="q" id="cfQ"></div><div class="s" id="cfS"></div>'+
 '<button class="btn red" id="cfY"></button><button class="btn out" id="cfN" style="margin-top:10px" onclick="cfClose()"></button></div></div><div id="toast"></div>');
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2800)}
/* ask(คำถาม, คำอธิบาย, ทำเมื่อยืนยัน, ข้อความปุ่มยืนยัน, ข้อความปุ่มยกเลิก, ok) — ok=true ปุ่มเป็นสีเขียว (ค่าเริ่มต้นสีแดงสำหรับลบ) */
function ask(q,sub,fn,yes,no,ok){
  document.getElementById('cfQ').textContent=q;document.getElementById('cfS').textContent=sub||'';
  const y=document.getElementById('cfY');y.textContent=yes||'🗑 ลบ';y.className='btn '+(ok?'':'red');
  document.getElementById('cfN').textContent=no||'ไม่ลบ';
  y.onclick=()=>{cfClose();fn()};document.getElementById('cf').classList.add('on');
}
function cfClose(){document.getElementById('cf').classList.remove('on')}
