/* ===== เมนู ===== */
const TABS=[['home','🏠','หน้าแรก'],['pts','⭐','แต้ม/รางวัล'],['me','👤','ข้อมูลฉัน']];
const locked=t=>GATE&&!plots.length&&t==='pts';
function go(t){cur=t;anim=true;renderHome();window.scrollTo(0,0)}
function renderHome(){
  const nav=document.getElementById('bnav'),box=document.getElementById('home');
  if(!me){
    nav.style.display='none';
    box.innerHTML=authMode==='reg'?regView():loginView();return}
  nav.style.display='';
  nav.innerHTML=TABS.map(([id,ic,l])=>`<button class="bn ${id===cur?'on':''} ${locked(id)?'lkd':''}" onclick="go('${id}')"><span class="i">${ic}</span>${l}${locked(id)?'<span class="lk">🔒</span>':''}</button>`).join('');
  box.innerHTML=locked(cur)?gate():(cur==='home'?tabHome():cur==='pts'?tabPts():tabMe());
  anim=false;
  if(cur==='home')mkQR(document.getElementById('qrSm'),84);
}
