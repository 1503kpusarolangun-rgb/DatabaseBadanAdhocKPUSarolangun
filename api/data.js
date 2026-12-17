import { neon } from '@neondatabase/serverless';
import { deny } from '../auth.js';
const F = ['nama','ttl','jk','kategori','jabatan','kecamatan','desa','tps','periode','status','hp'];
const OK = { jk: ['Laki-laki','Perempuan'], kategori: ['PPK','PPS','KPPS','Pantarlih'], status: ['Aktif','PAW','Berhenti','Tidak Aktif'] };
async function db() {
  const sql = neon(process.env.DATABASE_URL);
  await sql`CREATE TABLE IF NOT EXISTS anggota (id SERIAL PRIMARY KEY, sig TEXT UNIQUE NOT NULL, data JSONB NOT NULL)`;
  return sql;
}
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
async function handle(request, work) {
  const no = deny(request); if (no) return no;
  try { return await work(await db()); }
  catch (e) { console.error(e); return json({ error: 'Database bermasalah. Periksa DATABASE_URL.' }, 500); }
}
export function GET(request) {
  const after = Number(new URL(request.url).searchParams.get('after')) || 0;
  return handle(request, async sql => json(await sql`SELECT id, data FROM anggota WHERE id > ${after} ORDER BY id LIMIT 5000`));
}
export function POST(request) {
  return handle(request, async sql => {
    if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'Format salah' }, 415);
    const list = await request.json().catch(() => null);
    const valid = d => d && F.every(f => typeof d[f] === 'string' && d[f].length <= 200) && F.every(f => f === 'hp' || f === 'tps' || d[f]) && (d.kategori !== 'KPPS' || d.tps) && Object.keys(OK).every(k => OK[k].includes(d[k]));
    if (!Array.isArray(list) || list.length > 1000 || !list.every(valid)) return json({ error: 'Data tidak valid' }, 400);
    const rows = list.map(d => ({ sig: JSON.stringify([...['nama','ttl','kategori','kecamatan','desa','periode'], ...(d.tps ? ['tps'] : [])].map(f => d[f].toLowerCase())), data: Object.fromEntries(F.map(f => [f, d[f]])) }));
    await sql`INSERT INTO anggota (sig, data) SELECT x->>'sig', x->'data' FROM jsonb_array_elements(${JSON.stringify(rows)}::jsonb) x ON CONFLICT (sig) DO NOTHING`;
    return json({ ok: true });
  });
}
export function PATCH(request) {
  return handle(request, async sql => {
    if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'Format salah' }, 415);
    const { ids, status } = (await request.json().catch(() => null)) || {};
    if (!Array.isArray(ids) || !ids.length || !ids.every(i => Number.isInteger(i) && i > 0) || !OK.status.includes(status)) return json({ error: 'Data tidak valid' }, 400);
    await sql`UPDATE anggota SET data = jsonb_set(data, '{status}', to_jsonb(${status}::text)) WHERE id IN (SELECT value::int FROM jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb))`;
    return json({ ok: true });
  });
}
export function DELETE(request) {
  return handle(request, async sql => {
    const q = new URL(request.url).searchParams, id = Number(q.get('id'));
    if (q.get('all') === '1') {
      const k = q.get('kategori');
      if (!k) await sql`DELETE FROM anggota`;
      else if (OK.kategori.includes(k)) await sql`DELETE FROM anggota WHERE data->>'kategori' = ${k}`;
      else return json({ error: 'Kategori tidak valid' }, 400);
    }
    else if (Number.isInteger(id) && id > 0) await sql`DELETE FROM anggota WHERE id = ${id}`;
    else return json({ error: 'ID tidak valid' }, 400);
    return json({ ok: true });
  });
}
