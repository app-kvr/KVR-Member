-- KVR — สร้างตารางใน Supabase: SQL Editor → วางทั้งไฟล์ → Run
create table if not exists members (
  no         text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists rewards (
  idx  int primary key,
  data jsonb not null
);
create table if not exists logs (
  id   bigint generated always as identity primary key,
  no   text,
  ts   bigint not null,
  data jsonb not null
);
create index if not exists members_phone on members ((data->>'phone'));
create index if not exists members_cid   on members ((data->>'cid'));
create index if not exists logs_ts       on logs (ts desc);

alter table members enable row level security;
alter table rewards enable row level security;
alter table logs    enable row level security;

-- ⚠ โหมดทดลอง: ให้คีย์ anon อ่าน/เขียนได้ทุกแถว (ใครมีคีย์ก็เข้าถึงข้อมูลได้)
-- ก่อนใช้กับสมาชิกจริง ต้องเปลี่ยนเป็น Supabase Auth + นโยบาย RLS รายคน
create policy "kvr demo all" on members for all to anon using (true) with check (true);
create policy "kvr demo all" on rewards for all to anon using (true) with check (true);
create policy "kvr demo all" on logs    for all to anon using (true) with check (true);
