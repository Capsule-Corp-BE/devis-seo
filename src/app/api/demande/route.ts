import { NextResponse, type NextRequest } from 'next/server';
import { clientIp } from '@/lib/client-ip';
import { readProxyHops } from '@/lib/env';
import { handleQuoteRequest } from '@/lib/handle-request';
import { createRateLimiter } from '@/lib/rate-limit';
import { sendMail } from '@/lib/smtp';

const limiter = createRateLimiter({ max: 5, windowMs: 10 * 60_000 });
const MAX_BODY_BYTES = 32_000;

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: 'Votre message est trop long.' }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: 'Demande illisible. Rechargez la page et recommencez.' }, { status: 400 });
  }
  const ip = clientIp(req.headers, readProxyHops());
  const res = await handleQuoteRequest(body, ip, {
    send: async (mail) => {
      try {
        await sendMail(mail);
      } catch (err) {
        console.error('[devis] envoi impossible :', err instanceof Error ? err.message : err);
        throw err;
      }
    },
    limiter,
  });
  return NextResponse.json(res.body, { status: res.status });
}
