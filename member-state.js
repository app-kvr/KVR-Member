/* ===== สถานะแอป ===== */
const GATE=true;   // true = ต้องลงแปลงนาอย่างน้อย 1 แปลงก่อน จึงดูแต้ม/รางวัลได้
const HOME=[16.0617,102.7334];
let DB,me=null,PL=[],plots=[],SALES=[],ledger=[],REWARDS=[],YEARS=[];
let yr,met='amt',anim=true,cur='home',authMode='login',fails=0,lockUntil=0;
function loadAll(){
  DB=rd();REWARDS=DB.rewards;
  const cn=localStorage.getItem(CURK);
  me=DB.members.find(x=>x.no===cn)||null;
  if(!me){PL=[];plots=[];SALES=[];ledger=[];YEARS=[];return}
  PL=me.plots=me.plots||[];SALES=me.sales=me.sales||[];ledger=me.ledger=me.ledger||[];
  plots=PL.filter(p=>!p.del);
  YEARS=[...new Set(SALES.map(x=>x.d.slice(0,4)))].sort().reverse();
  if(!YEARS.includes(yr))yr=YEARS[0];
}
/* แก้ข้อมูลสมาชิก: อ่านฐานล่าสุดก่อนเขียน กันทับข้อมูลที่พนักงานเพิ่งบันทึก */
function mut(fn){if(!me)return;const d=rd(),m=d.members.find(x=>x.no===me.no);if(m)fn(m);wr(d);loadAll()}
loadAll();
const addr=()=>me.tambon&&me.tambon!=='-'?`ต.${esc(me.tambon)} อ.${esc(me.amphoe||'-')} จ.${esc(me.province||'')}`:`จ.${esc(me.province||'')}`;
const val=id=>document.getElementById(id).value.trim();
const dg=id=>document.getElementById(id).value.replace(/\D/g,'');
