// Moyasar checkout for ONEHARDSET.
// action "checkout": signed-in user -> server prices the item, creates a Moyasar invoice, returns its hosted payment URL.
// action "confirm" / Moyasar callback: re-fetches the invoice from Moyasar and, only if it is paid for the exact
// amount, marks the order paid and grants the plan or recipe pack. Safe to call more than once.
// Secret required: MOYASAR_SECRET_KEY (set by the owner in Supabase > Edge Functions > Secrets).
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

// Prices in SAR. Keep in step with TIERP / PACKS / PBUN / UPA / UPB in platform/index.html.
const TIERP: Record<string, Record<string, number>> = { std: { m: 99, y: 799 }, plus: { m: 169, y: 1349 } };
const PLAN_MONTHS: Record<string, number> = { m: 1, y: 12 };
const PACK_PR: Record<string, number[]> = {
  pro: [29, 59, 99, 169], fun: [24, 49, 79, 139], smo: [19, 39, 65, 119], sau: [15, 29, 45, 79],
};
const PACK_IDS = Object.keys(PACK_PR);
const PBUN = [59, 119, 199, 349];
const PER_MONTHS = [1, 3, 12, 0]; // 0 = lifetime
const PPLUS = 0.25, UPA = 9, UPB = 24;
const NAMES: Record<string, string> = { pro: "Full Protein", fun: "Fun Calories", smo: "High-Protein Smoothies", sau: "Healthy Sauces", all: "All four recipe packs" };

const ORIGIN_OK = (o: string) =>
  /^https:\/\/(www\.)?onehardsetclub\.com$/.test(o) ||
  /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(o) ||
  /^http:\/\/localhost(:\d+)?$/.test(o);

const ymd = (d: Date) => d.toISOString().slice(0, 10);
const addMonths = (d: Date, n: number) => { const x = new Date(d); x.setUTCMonth(x.getUTCMonth() + n); return x; };

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const admin = () => createClient(SB_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function moyasar(sk: string, path: string, init: RequestInit = {}) {
  const r = await fetch("https://api.moyasar.com/v1" + path, {
    ...init,
    headers: { Authorization: "Basic " + btoa(sk + ":"), "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const body = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, body };
}

async function activePlusTier(db: ReturnType<typeof admin>, uid: string) {
  const { data } = await db.from("subscriptions").select("tier").eq("user_id", uid).eq("status", "active")
    .gte("ends_at", ymd(new Date())).eq("tier", "plus").limit(1);
  return !!(data && data.length);
}

// Server-side price. Returns null for anything not on the price list.
async function price(db: ReturnType<typeof admin>, uid: string, b: any) {
  if (b.kind === "plan") {
    const p = TIERP[b.tier]?.[b.plan];
    if (!p) return null;
    return { amount: p, item: `plan-${b.tier}-${b.plan}`, desc: `ONEHARDSET ${b.tier === "plus" ? "Plus" : "Standard"} – ${b.plan === "y" ? "1 year" : "1 month"}`, meta: { kind: "plan", tier: b.tier, plan: b.plan } };
  }
  if (b.kind === "pack") {
    const id = String(b.id), per = Number(b.per), upd = !!b.upd;
    if (!(id === "all" || PACK_IDS.includes(id)) || !(per >= 0 && per <= 3 && Number.isInteger(per))) return null;
    const plus = await activePlusTier(db, uid);
    const raw = id === "all" ? PBUN[per] : PACK_PR[id][per];
    const base = plus ? Math.round(raw * (1 - PPLUS)) : raw;
    const amount = base + (upd ? (id === "all" ? UPB : UPA) : 0);
    const len = PER_MONTHS[per] === 0 ? "lifetime" : PER_MONTHS[per] === 12 ? "1 year" : `${PER_MONTHS[per]} month${PER_MONTHS[per] > 1 ? "s" : ""}`;
    return { amount, item: `pack-${id}-${per}${upd ? "-u" : ""}`, desc: `ONEHARDSET ${NAMES[id]} – ${len}`, meta: { kind: "pack", id, per, upd, plus } };
  }
  return null;
}

async function grant(db: ReturnType<typeof admin>, uid: string, m: any) {
  const today = new Date();
  if (m.kind === "plan") {
    const { data: last } = await db.from("subscriptions").select("ends_at").eq("user_id", uid).eq("status", "active")
      .order("ends_at", { ascending: false }).limit(1).maybeSingle();
    const base = last?.ends_at && new Date(last.ends_at) > today ? new Date(last.ends_at) : today;
    const ends = addMonths(base, PLAN_MONTHS[m.plan]);
    const { error } = await db.from("subscriptions").insert({ user_id: uid, plan: m.plan, tier: m.tier, status: "active", starts_at: ymd(today), ends_at: ymd(ends) });
    if (error) throw new Error("sub_" + error.code);
    return;
  }
  const ids = m.id === "all" ? PACK_IDS : [m.id];
  const months = PER_MONTHS[m.per];
  const { data: cur } = await db.from("pack_grants").select("pack,exp,upd").eq("user_id", uid).in("pack", ids);
  const rows = ids.map((pack) => {
    const c = cur?.find((x) => x.pack === pack);
    const lifetime = months === 0 || (c && c.exp === null);
    let exp: string | null = null;
    if (!lifetime) {
      const base = c?.exp && new Date(c.exp) > today ? new Date(c.exp) : today;
      exp = ymd(addMonths(base, months));
    }
    return { user_id: uid, pack, exp, upd: !!m.upd || !!c?.upd, updated_at: new Date().toISOString() };
  });
  const { error } = await db.from("pack_grants").upsert(rows);
  if (error) throw new Error("pack_" + error.code);
}

// Re-check an invoice with Moyasar and grant once. Never trusts the caller's payload.
async function confirm(sk: string, invoiceId: string) {
  const db = admin();
  const { data: o } = await db.from("orders").select("id,user_id,amount,status,meta").eq("payment_id", invoiceId).maybeSingle();
  if (!o) return { status: 404, body: { error: "order" } };
  if (o.status === "paid") return { status: 200, body: { ok: true, repeated: true, kind: o.meta?.kind } };
  const r = await moyasar(sk, `/invoices/${invoiceId}`);
  if (!r.ok) return { status: 502, body: { error: "moyasar_" + r.status } };
  const inv = r.body;
  if (inv.status !== "paid") return { status: 402, body: { error: "not_paid", status: inv.status } };
  if (inv.currency !== "SAR" || inv.amount !== Math.round(Number(o.amount) * 100)) return { status: 402, body: { error: "amount_mismatch" } };
  if (inv.metadata?.order_id !== o.id || inv.metadata?.user_id !== o.user_id) return { status: 403, body: { error: "owner_mismatch" } };
  // Claim the order first so two parallel confirms can't both grant.
  const { data: claimed } = await db.from("orders").update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", o.id).eq("status", "pending").select("id");
  if (!claimed || !claimed.length) return { status: 200, body: { ok: true, repeated: true, kind: o.meta?.kind } };
  try { await grant(db, o.user_id, o.meta); }
  catch (e) {
    await db.from("orders").update({ status: "pending", paid_at: null }).eq("id", o.id);
    return { status: 500, body: { error: String((e as Error).message) } };
  }
  return { status: 200, body: { ok: true, kind: o.meta?.kind } };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const sk = Deno.env.get("MOYASAR_SECRET_KEY");
  if (!sk) return json({ error: "not_configured" }, 503);

  let b: any;
  try { b = await req.json(); } catch { return json({ error: "body" }, 400); }

  // Moyasar invoice callback: body is the invoice (or a payment carrying invoice_id).
  if (!b.action) {
    const id = typeof b.invoice_id === "string" ? b.invoice_id : typeof b.id === "string" ? b.id : "";
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "id" }, 400);
    const r = await confirm(sk, id);
    return json(r.body, r.status === 402 ? 200 : r.status);
  }

  if (b.action === "confirm") {
    const db = admin();
    const oid = String(b.order || "");
    if (!/^[0-9a-f-]{36}$/i.test(oid)) return json({ error: "order" }, 400);
    const { data: o } = await db.from("orders").select("payment_id").eq("id", oid).maybeSingle();
    if (!o?.payment_id) return json({ error: "order" }, 404);
    const r = await confirm(sk, o.payment_id);
    return json(r.body, r.status);
  }

  if (b.action === "checkout") {
    const auth = req.headers.get("Authorization") ?? "";
    const uc = createClient(SB_URL, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: u } = await uc.auth.getUser();
    const user = u?.user;
    if (!user) return json({ error: "auth" }, 401);
    const origin = String(b.origin || "");
    if (!ORIGIN_OK(origin)) return json({ error: "origin" }, 400);
    const db = admin();
    const p = await price(db, user.id, b);
    if (!p) return json({ error: "item" }, 400);

    const { data: o, error: oe } = await db.from("orders").insert({ user_id: user.id, item: p.item, amount: p.amount, status: "pending", meta: p.meta }).select("id").single();
    if (oe || !o) return json({ error: "order_" + oe?.code }, 500);

    const back = `${origin}/?mp=${o.id}`;
    const fnUrl = `${SB_URL}/functions/v1/moyasar`;
    const r = await moyasar(sk, "/invoices", {
      method: "POST",
      body: JSON.stringify({
        amount: p.amount * 100,
        currency: "SAR",
        description: p.desc,
        callback_url: fnUrl,
        success_url: back,
        back_url: back,
        metadata: { order_id: o.id, user_id: user.id, item: p.item },
      }),
    });
    if (!r.ok || !r.body?.id || !r.body?.url) {
      await db.from("orders").update({ status: "failed" }).eq("id", o.id);
      return json({ error: "moyasar_" + r.status, detail: r.body?.message ?? null }, 502);
    }
    await db.from("orders").update({ payment_id: r.body.id }).eq("id", o.id);
    return json({ ok: true, url: r.body.url, order: o.id, amount: p.amount });
  }
  return json({ error: "action" }, 400);
});
