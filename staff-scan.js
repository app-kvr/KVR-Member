/* สแกน QR ด้วยกล้อง — เรียก onScan(ข้อความ) ใน staff.js เมื่ออ่านได้ */
let stream=null,scanning=false;
async function scan(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return toast('เครื่องนี้เปิดกล้องไม่ได้ ใช้เบอร์โทรหรือเลขบัตรแทน');
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}
  catch(e){return toast('เปิดกล้องไม่ได้ กรุณากด "อนุญาต" ให้ใช้กล้อง (เว็บต้องเป็น https)')}
  const v=document.getElementById('vid');v.srcObject=stream;await v.play();
  document.getElementById('cam').classList.add('on');scanning=true;
  const det=('BarcodeDetector' in window)?new BarcodeDetector({formats:['qr_code']}):null;
  const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  const tick=async()=>{
    if(!scanning)return;
    let txt='';
    if(v.videoWidth){
      try{
        if(det){const r=await det.detect(v);if(r.length)txt=r[0].rawValue}
        else if(window.jsQR){cv.width=v.videoWidth;cv.height=v.videoHeight;cx.drawImage(v,0,0);
          const im=cx.getImageData(0,0,cv.width,cv.height),r=jsQR(im.data,im.width,im.height);if(r)txt=r.data}
      }catch(e){}
    }
    if(txt){onScan(txt);return}
    requestAnimationFrame(tick);
  };
  tick();
}
function stopScan(){scanning=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;document.getElementById('cam').classList.remove('on')}
