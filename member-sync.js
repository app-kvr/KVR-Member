/* ===== ซิงก์กับแอปพนักงาน ===== */
async function refresh(){
  if(cloud.on){const cn=localStorage.getItem(CURK);if(cn)await cloud.member('no',cn);await cloud.rewards()}
  const had=!!me,oldPts=me?me.pts:0,oldN=ledger.length;
  loadAll();
  const typing=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if(!document.getElementById('mapScr').classList.contains('on')&&!document.getElementById('psheet').classList.contains('on')&&!typing)renderHome();
  if(had&&!me)return toast('บัญชีนี้ถูกลบหรือไม่พบแล้ว');
  if(me&&(me.pts!==oldPts||ledger.length!==oldN)){const d=me.pts-oldPts;toast(d>0?'🔔 ได้รับ +'+fm(d)+' แต้ม':d<0?'🔔 ใช้ไป '+fm(-d)+' แต้ม':'🔔 ข้อมูลอัปเดต')}
}
window.addEventListener('storage',e=>{if(e.key===DBK||e.key===CURK||e.key===null)refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
if(cloud.on)setInterval(()=>{if(!document.hidden&&me)refresh()},20000);   // ดึงแต้มใหม่จากเซิร์ฟเวอร์ทุก 20 วินาที
