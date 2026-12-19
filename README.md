# KVR — ระบบสมาชิก + พนักงาน

เปิดทั้งสองแอปจากโดเมนเดียวกัน (วางในโฟลเดอร์เดียวกันบนโฮสต์) จะใช้ข้อมูลชุดเดียวกัน

    index.html        แอปสมาชิก (ชาวนา)
    staff.html        แอปพนักงาน (สะสมแต้ม / แลกรางวัล)
    css/
      base.css        สไตล์กลาง (สี ปุ่ม การ์ด ช่องกรอก กล่องยืนยัน)
      member.css      หน้าแอปสมาชิก
      map.css         แผนที่วาดแปลงนา
      staff.css       หน้าแอปพนักงาน
    js/
      config.js       ใส่ SUPABASE_URL / SUPABASE_KEY
      core.js         ฐานข้อมูลในเครื่อง + ตัวช่วยกลาง (ใช้ร่วมกัน)
      cloud.js        เชื่อม Supabase (ซิงก์ข้ามเครื่อง)
      seed.js         ข้อมูลตัวอย่าง                    (ใช้ร่วมกัน)
      ui.js           toast + กล่องยืนยัน               (ใช้ร่วมกัน)
      member-*.js     state, nav, auth, profile, home, sync, map, plots, boot
      staff.js        ลำดับงานพนักงาน
      staff-scan.js   สแกน QR ด้วยกล้อง

    supabase/setup.sql                 สร้างตาราง
    .github/workflows/keep-alive.yml   ปลุก Supabase ทุก 3 วัน

ลำดับโหลด: config -> core -> cloud -> seed -> ui -> ไฟล์ของแต่ละแอป (ดูใน index.html / staff.html)

ข้อมูลทดสอบ: 0891234567 PIN 1234 · 0812223344 PIN 5678

## ตั้งค่า Supabase (ฟรี)
1. สร้างโปรเจกต์ที่ supabase.com → SQL Editor → วาง `supabase/setup.sql` → Run
2. Project Settings → API → คัดลอก Project URL และ anon public key ใส่ใน `js/config.js`
3. GitHub repo → Settings → Secrets and variables → Actions → เพิ่ม `SUPABASE_URL` และ `SUPABASE_KEY`
   (ตัวปลุกรันทุก 3 วัน ทดสอบได้ที่แท็บ Actions → Keep Supabase awake → Run workflow)

เว้น config.js ว่างไว้ = โหมดทดลองในเครื่อง ข้อมูลไม่ข้ามเครื่อง

> ⚠ ตอนนี้คีย์ anon อ่าน/เขียนข้อมูลได้ทุกแถว (ดูท้าย setup.sql) อย่าใส่ข้อมูลสมาชิกจริงก่อนทำระบบล็อกอินและสิทธิ์รายคน
