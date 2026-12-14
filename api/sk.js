import { put, get, list, del } from '@vercel/blob';
import { deny } from '../auth.js';
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const clean = s => String(s || '').replace(/[^A-Za-z0-9._()-]+/g, '-').slice(0, 100);
async function handle(request, work) {
  const no = deny(request); if (no) return no;
  const q = new URL(request.url).searchParams, path = q.get('path');
  if (path && !path.startsWith('sk/')) return json({ error: 'Path tidak valid' }, 400);
  try { return await work(q, path); }
  catch (e) { console.error(e); return json({ error: 'Penyimpanan dokumen bermasalah. Periksa koneksi Blob.' }, 500); }
}
export function GET(request) {
  return handle(request, async (q, path) => {
    if (!path) {
      const all = []; let cursor;
      do { const r = await list({ prefix: 'sk/', cursor }); all.push(...r.blobs.map(b => b.pathname)); cursor = r.hasMore ? r.cursor : undefined; } while (cursor);
      return json(all);
    }
    const r = await get(path, { access: 'private' });
    if (r?.statusCode !== 200) return json({ error: 'Tidak ditemukan' }, 404);
    return new Response(r.stream, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store' } });
  });
}
export function POST(request) {
  return handle(request, async q => {
    if (request.headers.get('content-type') !== 'application/pdf') return json({ error: 'Hanya PDF' }, 415);
    const file = Buffer.from(await request.arrayBuffer());
    if (file.length > 4e6 || file.subarray(0, 4).toString() !== '%PDF') return json({ error: 'File harus PDF, maksimal 4 MB' }, 400);
    const name = clean(q.get('name')).replace(/\.pdf$/i, '') || 'dokumen';
    await put(`sk/${clean(q.get('kat')) || 'Lainnya'}/${clean(q.get('per')) || 'Tanpa-periode'}/${Date.now()}/${name}.pdf`, file, { access: 'private', contentType: 'application/pdf' });
    return json({ ok: true });
  });
}
export function DELETE(request) {
  return handle(request, async (q, path) => {
    if (!path) return json({ error: 'Path kosong' }, 400);
    await del(path); return json({ ok: true });
  });
}
