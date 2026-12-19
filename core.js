/* =====================================================================
   แกนกลาง KVR — ฐานข้อมูล + ตัวช่วย ใช้ร่วมกันทั้งแอปสมาชิกและแอปพนักงาน
   เก็บใน localStorage key: kvr_db  (ทั้งสองแอปต้องเปิดจากโดเมนเดียวกัน)
   *** PIN/แฮชฝั่งเบราว์เซอร์ใช้เพื่อสาธิตเท่านั้น — ของจริงต้องเก็บที่เซิร์ฟเวอร์ ***
   ===================================================================== */
const DBK=SUPABASE_URL?'kvr_cloud':'kvr_db',CURK='kvr_cur';   // config.js ต้องโหลดก่อนไฟล์นี้
let NO_FLOOR=0;                                               // เลขสมาชิกสูงสุดบนเซิร์ฟเวอร์ (cloud.lastNo)
const KG_PER_POINT=10;                       // ขาย 10 กก. = 1 แต้ม
const RICE=['ข้าวหอมมะลิ','ข้าวเหนียว','ข้าวขาว','อื่นๆ'];
const MON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];

const hp=s=>{let h=2166136261;const t='kvr|'+s;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)};
const fm=n=>Number(n).toLocaleString('th-TH');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const thDate=(d=new Date())=>d.getDate()+' '+MON[d.getMonth()]+' '+(d.getFullYear()+543);
const isoBE=(d=new Date())=>(d.getFullYear()+543)+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

function cidOk(c){if(!/^\d{13}$/.test(c))return false;let s=0;for(let i=0;i<12;i++)s+=+c[i]*(13-i);return (11-s%11)%10===+c[12]}
const maskCid=c=>c&&c.length===13?c[0]+'-'+c.slice(1,5)+'-xxxxx-'+c.slice(10,12)+'-'+c[12]:'ยังไม่ได้กรอก';

/* ===== ฐานข้อมูล ===== */
function rd(){try{const d=JSON.parse(localStorage.getItem(DBK)||'null');if(d&&d.members)return d}catch(e){}return cloud.on?{members:[],rewards:JSON.parse(JSON.stringify(SEED.rewards)),logs:[]}:JSON.parse(JSON.stringify(SEED))}
function wr(d){const old=cloud.on?rd():null;try{localStorage.setItem(DBK,JSON.stringify(d))}catch(e){toast('บันทึกไม่ได้ พื้นที่เก็บข้อมูลเต็มหรือถูกปิด')}if(old)cloud.push(old,d)}
/* อ่านฐานล่าสุด → แก้ → เขียนกลับ (กันทับข้อมูลที่อีกแอปเพิ่งบันทึก) */
function mutDB(fn){const d=rd();fn(d);wr(d);return d}

/* สมาชิกใหม่ (ใช้ทั้งตอนสมัครเองและตอนพนักงานสมัครให้) */
function newMember(d,o){
  const n=Math.max(NO_FLOOR,...d.members.map(m=>+String(m.no).split('-')[2]||0))+1;
  const m={no:'F-'+(new Date().getFullYear()+543)+'-'+String(n).padStart(4,'0'),phone:'',cid:'',pin:'',consent:thDate(),
    name:'',tambon:'-',amphoe:'-',province:'-',reg:thDate(),pts:0,plots:[],sales:[],ledger:[],...o};
  d.members.push(m);return m;
}
