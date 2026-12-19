/* ===== แผนที่ ===== */
let map,sat,street,poly,mk=[],mids=[],mvMk,meMk,pts=[],sel=null,editId=null,rice=RICE[0],others;
function initMap(){
  if(map)return;
  map=L.map('map',{zoomControl:false,attributionControl:false}).setView(HOME,17);
  sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:18}).addTo(map);
  street=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:20,maxNativeZoom:19});
  L.control.attribution({prefix:false}).addAttribution('Esri · OSM').addTo(map);
  others=L.layerGroup().addTo(map);
  map.on('click',()=>select(null));
}
function toggleLayer(){if(map.hasLayer(sat)){map.removeLayer(sat);street.addTo(map)}else{map.removeLayer(street);sat.addTo(map)}}
function openMap(id){
  editId=id||null;
  document.getElementById('mapScr').classList.add('on');
  initMap();setTimeout(()=>map.invalidateSize(),50);
  others.clearLayers();
  plots.filter(p=>p.id!==editId).forEach(p=>L.polygon(p.pts,{color:'#fff',weight:2,fillOpacity:.15,dashArray:'6'}).addTo(others));
  sel=null;
  if(editId){
    const p=plots.find(p=>p.id===editId);pts=p.pts.map(x=>[...x]);rice=p.rice||RICE[0];
    map.fitBounds(L.latLngBounds(pts),{padding:[60,60],maxZoom:19});draw();
  }else{
    rice=RICE[0];
    const c=map.getCenter();pts=box(c.lat,c.lng,40);draw();
    document.getElementById('hint').style.display='';
    gps(true,true);
  }
}
function closeMap(){document.getElementById('mapScr').classList.remove('on');loadAll();renderHome()}
function box(lat,lng,s){const dy=s/2/111320,dx=s/2/(111320*Math.cos(lat*Math.PI/180));
  return [[lat+dy,lng-dx],[lat+dy,lng+dx],[lat-dy,lng+dx],[lat-dy,lng-dx]]}
const cen=()=>[pts.reduce((s,p)=>s+p[0],0)/pts.length,pts.reduce((s,p)=>s+p[1],0)/pts.length];
function areaM2(a){const la=a[0][0]*Math.PI/180,kx=111320*Math.cos(la),ky=111320;
  const q=a.map(p=>[(p[1]-a[0][1])*kx,(p[0]-a[0][0])*ky]);let s=0;
  for(let i=0;i<q.length;i++){const j=(i+1)%q.length;s+=q[i][0]*q[j][1]-q[j][0]*q[i][1]}return Math.abs(s)/2}
function stat(){const m=areaM2(pts);document.getElementById('aRai').textContent=(m/1600).toFixed(2)+' ไร่';
  document.getElementById('aSqm').textContent=Math.round(m).toLocaleString()+' ตร.ม.'}
function draw(){
  if(poly)map.removeLayer(poly);mk.forEach(m=>map.removeLayer(m));mk=[];mids.forEach(m=>map.removeLayer(m));mids=[];if(mvMk)map.removeLayer(mvMk);
  poly=L.polygon(pts,{color:'#F2DFA0',weight:4,fillColor:'#3D8A68',fillOpacity:.35}).addTo(map);
  pts.forEach((p,i)=>{
    const m=L.marker(p,{draggable:true,icon:L.divIcon({className:'',html:`<div class="pt ${i===sel?'sel':''}">${i+1}</div>`,iconSize:[44,44],iconAnchor:[22,22]})}).addTo(map);
    m.on('drag',e=>{pts[i]=[e.latlng.lat,e.latlng.lng];poly.setLatLngs(pts);mvMk.setLatLng(cen());updMids();stat()});
    m.on('dragstart click',()=>select(i));
    mk.push(m);
  });
  pts.forEach((p,i)=>{
    const a=p,b=pts[(i+1)%pts.length];
    const m=L.marker([(a[0]+b[0])/2,(a[1]+b[1])/2],{zIndexOffset:-50,icon:L.divIcon({className:'',html:'<div class="mid">+</div>',iconSize:[34,34],iconAnchor:[17,17]})}).addTo(map);
    m.on('click',ev=>{L.DomEvent.stopPropagation(ev);insertAt(i)});
    mids.push(m);
  });
  mvMk=L.marker(cen(),{draggable:true,zIndexOffset:-100,icon:L.divIcon({className:'',html:'<div class="mv">✥</div>',iconSize:[50,50],iconAnchor:[25,25]})}).addTo(map);
  let last;
  mvMk.on('dragstart',e=>last=e.target.getLatLng());
  mvMk.on('drag',e=>{const n=e.target.getLatLng(),dy=n.lat-last.lat,dx=n.lng-last.lng;last=n;
    pts=pts.map(p=>[p[0]+dy,p[1]+dx]);poly.setLatLngs(pts);mk.forEach((m,i)=>m.setLatLng(pts[i]));updMids();stat()});
  stat();btn();
}
function select(i){
  if(sel===i)return;sel=i;
  document.querySelectorAll('.pt').forEach((e,k)=>e.classList.toggle('sel',k===i));btn();
}
function btn(){document.getElementById('btnDel').classList.toggle('off',pts.length<=3)}
function updMids(){mids.forEach((m,i)=>{const a=pts[i],b=pts[(i+1)%pts.length];m.setLatLng([(a[0]+b[0])/2,(a[1]+b[1])/2])})}
function insertAt(i){
  document.getElementById('hint').style.display='none';
  const a=pts[i],b=pts[(i+1)%pts.length];
  pts.splice(i+1,0,[(a[0]+b[0])/2,(a[1]+b[1])/2]);sel=i+1;draw();
  toast('เพิ่มจุดที่ '+(i+2)+' แล้ว ลากไปที่ขอบนาได้เลย');
}
const addPt=()=>insertAt(sel===null?pts.length-1:sel);
function delPt(){
  if(sel===null)return toast('แตะวงกลมจุดที่ต้องการลบก่อน แล้วกด ➖ อีกครั้ง');
  if(pts.length<=3)return toast('ต้องเหลืออย่างน้อย 3 จุด ลบไม่ได้แล้ว');
  const n=sel+1;
  ask('ลบจุดที่ '+n+' ใช่ไหม?','ขอบแปลงจะเปลี่ยนรูปตามจุดที่เหลือ',()=>{pts.splice(n-1,1);sel=null;draw();toast('ลบจุดที่ '+n+' แล้ว')});
}
function gps(move,quiet){
  if(!navigator.geolocation)return quiet||toast('เครื่องนี้ไม่รองรับ GPS');
  navigator.geolocation.getCurrentPosition(p=>{
    const ll=[p.coords.latitude,p.coords.longitude];
    if(meMk)map.removeLayer(meMk);
    meMk=L.marker(ll,{icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[20,20],iconAnchor:[10,10]}),interactive:false}).addTo(map);
    map.setView(ll,18);
    if(move&&!editId){pts=box(ll[0],ll[1],40);sel=null;draw()}
  },()=>quiet||toast('หาตำแหน่งไม่ได้ กรุณาเปิด GPS ในมือถือ'),{enableHighAccuracy:true,timeout:10000});
}
