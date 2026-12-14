// Web push: public key, test send, and the scheduled run. Deploy with verify_jwt = false (each action checks itself).
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { due } from "./logic.mjs";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const SB_URL = Deno.env.get("SUPABASE_URL")!;

async function config(db: any) {
  let { data } = await db.from("push_config").select("*").eq("id", 1).single();
  if (!data.public_key) {
    const k = webpush.generateVAPIDKeys();
    // only the first writer wins; read back whatever is stored
    await db.from("push_config").update({ public_key: k.publicKey, private_key: k.privateKey }).eq("id", 1).is("public_key", null);
    data = (await db.from("push_config").select("*").eq("id", 1).single()).data;
  }
  webpush.setVapidDetails("https://onehardsetclub.com", data.public_key, data.private_key);
  return data;
}

async function send(db: any, sub: any, msg: unknown) {
  try {
    await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(msg), { TTL: 3600 });
    return true;
  } catch (e: any) {
    if (e?.statusCode === 404 || e?.statusCode === 410) await db.from("push_subs").delete().eq("endpoint", sub.endpoint);
    else console.error("push", e?.statusCode, String(e?.body || e).slice(0, 200));
    return false;
  }
}

const isPlus = async (db: any, uid: string) => {
  const { data } = await db.from("subscriptions").select("id").eq("user_id", uid).eq("tier", "plus")
    .in("status", ["trialing", "active", "past_due"]).limit(1);
  return !!data?.length;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { action } = await req.json().catch(() => ({ action: "" }));
    const db = createClient(SB_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const cfg = await config(db);

    if (action === "run") {
      if (req.headers.get("x-cron-secret") !== cfg.cron_secret) return json({ error: "forbidden" }, 403);
      const { data: subs } = await db.from("push_subs").select("*").limit(5000);
      let sent = 0;
      const plus = new Map<string, boolean>(), state = new Map<string, any>();
      for (const s of subs || []) {
        if (!plus.has(s.user_id)) plus.set(s.user_id, await isPlus(db, s.user_id));
        if (!plus.get(s.user_id)) continue;
        if (!state.has(s.user_id)) {
          const { data } = await db.from("user_state").select("data").eq("user_id", s.user_id).maybeSingle();
          state.set(s.user_id, data?.data || {});
        }
        for (const m of due(s, state.get(s.user_id))) {
          // one of each kind per device per day: the insert fails if it was already sent
          const { error } = await db.from("push_sent").insert({ endpoint: s.endpoint, day: m.day, kind: m.kind });
          if (!error && await send(db, s, m)) sent++;
        }
      }
      return json({ sent });
    }

    // the rest needs a signed-in user
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: { user } } = await db.auth.getUser(token);
    if (!user) return json({ error: "auth" }, 401);
    if (action === "key") return json({ key: cfg.public_key });
    if (action === "test") {
      if (!await isPlus(db, user.id)) return json({ error: "plus" }, 403);
      const { data: subs } = await db.from("push_subs").select("*").eq("user_id", user.id);
      let sent = 0;
      for (const s of subs || []) {
        const en = s.lang === "en";
        if (await send(db, s, { title: "ONEHARDSET", body: en ? "Notifications are working." : "التنبيهات شغالة 👌", lang: en ? "en" : "ar", tag: "ohs-test" })) sent++;
      }
      return json({ sent });
    }
    return json({ error: "action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "server" }, 500);
  }
});
