/* =====================================================================
   เชื่อม Supabase (REST) — แอปยังอ่านจากแคชในเครื่องแบบเดิม (rd/wr)
   แล้วชั้นนี้: ดึงเฉพาะแถวที่ต้องใช้มาใส่แคช และส่งเฉพาะส่วนที่เปลี่ยนขึ้นเซิร์ฟเวอร์
   ตาราง: members(no, data) · rewards(idx, data) · logs(no, ts, data)
   ===================================================================== */
const cloud={
  on:!!(SUPABASE_URL&&SUPABASE_KEY),
  async req(path,o={}){
    const r=await fetch(SUPABASE_URL+'/rest/v1/'+path,{...o,headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+SUPABASE_KEY,'Content-Type':'application/json',...(o.headers||{})}});
    const t=await r.text();if(!r.ok)throw new Error(r.status+' '+t.slice(0,150));
    try{return t?JSON.parse(t):null}catch(e){return null}
  },
  fail(e){console.warn('[cloud]',e);const n=Date.now();if(n-(this.warned||0)>8000){this.warned=n;toast('เชื่อมฐานข้อมูลไม่ได้ ลองใหม่อีกครั้ง')}},
  cache(fn){const d=rd();fn(d);try{localStorage.setItem(DBK,JSON.stringify(d))}catch(e){}},

  /* ดึงสมาชิกตามเงื่อนไข: col = no | phone | cid */
  async member(col,val){
    if(!this.on)return;
    try{
      const q=(col==='no'?'no':'data->>'+col)+'=eq.'+encodeURIComponent(val);
      const rows=await this.req('members?'+q+'&select=no,data');
      this.cache(d=>{
        rows.forEach(r=>{const i=d.members.findIndex(m=>m.no===r.no);i<0?d.members.push(r.data):d.members[i]=r.data});
        if(col==='no'&&!rows.length)d.members=d.members.filter(m=>m.no!==val);
      });
    }catch(e){this.fail(e)}
  },
  async rewards(){
    if(!this.on)return;
    try{
      const rows=await this.req('rewards?select=idx,data&order=idx');
      if(!rows.length){await this.req('rewards',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(SEED.rewards.map((r,i)=>({idx:i,data:r})))});return}
      this.cache(d=>{d.rewards=rows.map(r=>r.data)});
    }catch(e){this.fail(e)}
  },
  async logs(t0){
    if(!this.on)return;
    try{const rows=await this.req('logs?ts=gte.'+t0+'&select=data&order=ts.desc&limit=50');this.cache(d=>{d.logs=rows.map(r=>r.data)})}
    catch(e){this.fail(e)}
  },
  /* เลขสมาชิกล่าสุดบนเซิร์ฟเวอร์ — กันเลขซ้ำตอนสมัคร */
  async lastNo(){
    if(!this.on)return;
    try{const r=await this.req('members?select=no&order=no.desc&limit=1');if(r.length)NO_FLOOR=+String(r[0].no).split('-')[2]||0}
    catch(e){this.fail(e)}
  },

  /* ส่งเฉพาะที่เปลี่ยนจาก old → d ขึ้นเซิร์ฟเวอร์ (เรียกจาก wr) */
  push(old,d){
    const J=JSON.stringify,H={Prefer:'return=minimal'},k=s=>encodeURIComponent(s),jobs=[];
    const was=new Map(old.members.map(m=>[m.no,J(m)])),now=new Set(d.members.map(m=>m.no));
    d.members.forEach(m=>{const s=was.get(m.no);if(s===J(m))return;
      jobs.push(s===undefined?this.req('members',{method:'POST',headers:H,body:J({no:m.no,data:m})})
                             :this.req('members?no=eq.'+k(m.no),{method:'PATCH',headers:H,body:J({data:m,updated_at:new Date().toISOString()})}))});
    old.members.forEach(m=>{if(!now.has(m.no)){
      jobs.push(this.req('logs?no=eq.'+k(m.no),{method:'DELETE'}),this.req('members?no=eq.'+k(m.no),{method:'DELETE'}))}});
    d.rewards.forEach((r,i)=>{if(J(r)!==J(old.rewards[i]))
      jobs.push(this.req('rewards?on_conflict=idx',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:J({idx:i,data:r})}))});
    const seen=new Set(old.logs.map(l=>l.ts)),add=d.logs.filter(l=>!seen.has(l.ts));
    if(add.length)jobs.push(this.req('logs',{method:'POST',headers:H,body:J(add.map(l=>({no:l.no,ts:l.ts,data:l})))}));
    Promise.all(jobs).catch(e=>this.fail(e));
  }
};
