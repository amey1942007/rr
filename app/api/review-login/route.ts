import { createHash, timingSafeEqual } from 'node:crypto';

function matches(input: string, expected: string) {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(input), digest(expected));
}

export async function POST(request: Request) {
  const expectedEntry = process.env.RECRUITMENT_REVIEW_ENTRY;
  const expectedPassword = process.env.RECRUITMENT_REVIEW_PASSWORD;
  if (!expectedEntry || !expectedPassword) return Response.json({ error: 'Review login is unavailable.' }, { status: 503 });

  let input;
  try { input = await request.json(); }
  catch { return Response.json({ error: 'Enter your review account details.' }, { status: 400 }); }

  const entry = typeof input?.entry === 'string' ? input.entry.trim().toUpperCase() : '';
  const password = typeof input?.password === 'string' ? input.password : '';
  const validEntry = entry.length <= 32 && matches(entry, expectedEntry);
  const validPassword = password.length <= 128 && matches(password, expectedPassword);
  if (!validEntry || !validPassword) {
    return Response.json({ error: 'Check your entry number and password.' }, { status: 401 });
  }
  return Response.json({ name: 'Amey' }, { headers: { 'Cache-Control': 'no-store' } });
}
