import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import * as webpush from "jsr:@negrel/webpush";

function b64ToU8(b64: string): Uint8Array {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const s = (b64 + pad).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(s);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function u8ToB64Url(u8: Uint8Array): string {
  return btoa(String.fromCharCode(...u8))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function toVapidJwk(pubB64: string, privB64: string) {
  const pub = b64ToU8(pubB64);
  const priv = b64ToU8(privB64);
  const x = pub.slice(1, 33);
  const y = pub.slice(33, 65);
  return {
    publicKey: {
      kty: "EC",
      crv: "P-256",
      x: u8ToB64Url(x),
      y: u8ToB64Url(y),
      ext: true,
    },
    privateKey: {
      kty: "EC",
      crv: "P-256",
      x: u8ToB64Url(x),
      y: u8ToB64Url(y),
      d: u8ToB64Url(priv),
      ext: true,
    },
  };
}

function toHeaderObj(h: any) {
  if (!h) return {};
  if (typeof h.forEach === "function") {
    const o: Record<string, string> = {};
    h.forEach((v: string, k: string) => (o[k.toLowerCase()] = String(v)));
    return o;
  }
  if (Array.isArray(h))
    return h.reduce(
      (o: Record<string, string>, [k, v]: [string, string]) => (
        (o[k.toLowerCase()] = String(v)),
        o
      ),
      {},
    );
  if (typeof h === "object")
    return Object.fromEntries(
      Object.entries(h).map(([k, v]) => [k.toLowerCase(), String(v)]),
    );
  return {};
}

async function readBody(res: any) {
  try {
    if (!res) return null;
    if (typeof res.text === "function") return await res.text();
    if (typeof res.json === "function") return JSON.stringify(await res.json());
    if (typeof res.buffer === "function")
      return (await res.buffer()).toString("utf8");
    if (typeof res.body === "string") return res.body;
  } catch {}
  return null;
}

serve(async (req) => {
  if (req.method !== "POST")
    return new Response("Method not allowed", { status: 405 });

  const auth = req.headers.get("Authorization");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  console.log("Auth:");
  console.log(auth);
  console.log("Service key:");
  console.log(serviceKey);
  if (!auth || auth !== `Bearer ${serviceKey}`)
    return new Response("Unauthorized custom", { status: 401 });

  const { messageTitle, messageBody } = await req.json();
  if (!messageTitle || !messageBody)
    return new Response("Missing messageTitle or messageBody", { status: 400 });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);
  const { data: subscriptions, error } = await supabase
    .from("notification_subscriptions")
    .select("endpoint, p256dh, auth");
  if (error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  if (!subscriptions?.length)
    return new Response("No subscriptions", { status: 200 });

  const subjectRaw = Deno.env.get("VAPID_SUBJECT") || "";
  const subject =
    subjectRaw.startsWith("mailto:") ||
    subjectRaw.startsWith("http://") ||
    subjectRaw.startsWith("https://")
      ? subjectRaw
      : `mailto:${subjectRaw}`;
  const publicKeyB64 = Deno.env.get("VAPID_PUBLIC_KEY") || "";
  const privateKeyB64 = Deno.env.get("VAPID_PRIVATE_KEY") || "";
  if (!subject || !publicKeyB64 || !privateKeyB64)
    return new Response("Missing VAPID environment variables", { status: 500 });

  const jwk = await toVapidJwk(publicKeyB64, privateKeyB64);
  const vapidKeys = await webpush.importVapidKeys(jwk);
  const server = await webpush.ApplicationServer.new({
    contactInformation: subject,
    vapidKeys,
  });

  const payload = JSON.stringify({ title: messageTitle, body: messageBody });

  const results = await Promise.allSettled(
    subscriptions.map(async (sub: any) => {
      try {
        const subscriber = server.subscribe({
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        });
        const res: any = await subscriber.pushTextMessage(payload, { ttl: 60 });
        return {
          sub,
          status: "fulfilled",
          response: {
            status: res?.status ?? null,
            statusText: res?.statusText ?? null,
            headers: toHeaderObj(res?.headers),
          },
        };
      } catch (error: any) {
        const res = error?.response || error?.res || null;
        const headers = toHeaderObj(res?.headers || error?.headers);
        const bodyText = await readBody(res);
        return {
          sub,
          status: "rejected",
          reason: {
            name: error?.name ?? null,
            message: error?.message ?? null,
            code: error?.code ?? null,
            status: res?.status ?? error?.status ?? error?.statusCode ?? null,
            statusText: res?.statusText ?? null,
            headers,
            bodyText,
            wwwAuthenticate: headers["www-authenticate"] ?? null,
            apnsId: headers["apns-id"] ?? null,
            retryAfter: headers["retry-after"] ?? null,
          },
        };
      }
    }),
  );

  return new Response(
    JSON.stringify(
      results.map((r: any) => (r.status === "fulfilled" ? r.value : r.reason)),
    ),
    {
      status: 200,
      headers: { "content-type": "application/json" },
    },
  );
});
