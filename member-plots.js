/* ===== บันทึก แปลงนา ===== */
function openSave(){
  const p=plots.find(p=>p.id===editId);
  document.getElementById('shT').textContent=p?'แก้ไขแปลงนา':'บันทึกแปลงนา';
  document.getElementById('fName').value=p?p.name:'แปลง '+(plots.length+1);
  chips();document.getElementById('sheet').classList.add('on');
}
function chips(){document.getElementById('chips').innerHTML=RICE.map(r=>`<button class="chip ${r===rice?'on':''}" onclick="rice='${r}';chips()">${r}</button>`).join('')}
function closeSheet(){document.getElementById('sheet').classList.remove('on')}
function savePlot(){
  const name=document.getElementById('fName').value.trim()||'แปลง '+(plots.length+1);
  const first=!plots.length;
  const o={id:editId||'p'+Date.now(),name,rice,pts:pts.map(p=>[+p[0].toFixed(7),+p[1].toFixed(7)]),rai:areaM2(pts)/1600};
  mut(m=>{const i=m.plots.findIndex(p=>p.id===o.id);i>=0?m.plots[i]=o:m.plots.push(o)});
  closeSheet();closeMap();toast(first&&GATE?'🎉 ปลดล็อก แต้ม และ รางวัล แล้ว':'✅ บันทึกแล้ว');
}
function rmPlot(pid){
  const p=PL.find(p=>p.id===pid);if(!p)return;
  ask('ลบแปลง "'+p.name+'" ใช่ไหม?','ข้อมูลไม่หาย เก็บไว้ที่ "แปลงที่ลบแล้ว" หน้าแรก กู้คืนได้ตลอด',()=>{
    mut(m=>{const q=m.plots.find(x=>x.id===pid);if(q)q.del=Date.now()});
    renderHome();
    toast('ลบแล้ว · กู้คืนได้ที่หน้าแรก')},'🗑 ลบ','ไม่ลบ');
}
function restorePlot(id){const p=PL.find(p=>p.id===id);if(!p)return;mut(m=>{const q=m.plots.find(x=>x.id===id);if(q)delete q.del});renderHome();toast('↩️ กู้คืน "'+p.name+'" แล้ว')}
