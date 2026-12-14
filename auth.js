export function deny(request) {
  const pass = process.env.APP_PASSWORD, user = process.env.APP_USER || 'admin';
  if (!pass || pass.length < 12) return new Response('APP_PASSWORD (minimal 12 karakter) belum diatur di Vercel.', { status: 503 });
  if (request.headers.get('authorization') === 'Basic ' + btoa(user + ':' + pass)) return;
  return new Response('Perlu masuk.', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Database Badan Adhoc"' } });
}
