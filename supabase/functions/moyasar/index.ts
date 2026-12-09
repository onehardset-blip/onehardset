// Moyasar checkout for ONEHARDSET.
// action "checkout": signed-in user -> server prices the item, creates a Moyasar invoice, returns its hosted payment URL.
// action "confirm" / Moyasar callback: re-fetches the invoice from Moyasar and, only if it is paid for the exact
// amount, marks the order paid and grants the plan or recipe pack. Safe to call more than once.
// Training plans are Moyasar Subscriptions with a 14-day free trial (actions sub_start / sub_sync / sub_cancel / sub_resume).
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
  pro: [29, 59, 119, 149], fun: [24, 49, 99, 119], smo: [19, 39, 79, 99], sau: [15, 29, 59, 69],
};
const PACK_IDS = Object.keys(PACK_PR);
// Discounts never stack: all four = PBUN for everyone; yearly Plus gets 25% off one book, or PBUNP (50% off) for all four.
const PBUN = [59, 119, 249, 299];
const PBUNP = [44, 88, 179, 219];
const PER_MONTHS = [1, 3, 12, 0]; // 0 = lifetime
const PPLUS = 0.25, UPA = 9, UPB = 36; // updates: 9 per book, never discounted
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

// The 25% book discount is for yearly Plus only.
async function activePlusTier(db: ReturnType<typeof admin>, uid: string) {
  const { data } = await db.from("subscriptions").select("tier").eq("user_id", uid).in("status", ["active", "trialing", "past_due"])
    .eq("tier", "plus").eq("plan", "y").limit(1);
  return !!(data && data.length);
}

// Server-side price. Returns null for anything not on the price list.
async function price(db: ReturnType<typeof admin>, uid: string, b: any) {
  if (b.kind === "pack") {
    const id = String(b.id), per = Number(b.per), upd = !!b.upd;
    if (!(id === "all" || PACK_IDS.includes(id)) || !(per >= 0 && per <= 3 && Number.isInteger(per))) return null;
    const plus = await activePlusTier(db, uid);
    const base = id === "all" ? (plus ? PBUNP[per] : PBUN[per]) : (plus ? Math.round(PACK_PR[id][per] * (1 - PPLUS)) : PACK_PR[id][per]);
    const amount = base + (upd ? (id === "all" ? UPB : UPA) : 0);
    const len = PER_MONTHS[per] === 0 ? "lifetime" : PER_MONTHS[per] === 12 ? "1 year" : `${PER_MONTHS[per]} month${PER_MONTHS[per] > 1 ? "s" : ""}`;
    return { amount, item: `pack-${id}-${per}${upd ? "-u" : ""}`, desc: `ONEHARDSET ${NAMES[id]} – ${len}`, meta: { kind: "pack", id, per, upd, plus } };
  }
  if (b.kind === "packs") {
    // Several books in one invoice. Every item is {id, per}; the four together at one period use the bundle price.
    const raw = Array.isArray(b.items) ? b.items : [];
    const seen = new Set<string>();
    const upd = raw.some((x: any) => !!x?.upd);
    let items: { id: string; per: number }[] = [];
    for (const x of raw) {
      const id = String(x?.id), per = Number(x?.per);
      if (!PACK_IDS.includes(id) || seen.has(id) || !(per >= 0 && per <= 3 && Number.isInteger(per))) return null;
      seen.add(id); items.push({ id, per });
    }
    if (!items.length) return null;
    if (items.length === PACK_IDS.length && items.every((x) => x.per === items[0].per)) items = [{ id: "all", per: items[0].per }];
    const plus = await activePlusTier(db, uid);
    const one = (x: { id: string; per: number }) => x.id === "all" ? (plus ? PBUNP[x.per] : PBUN[x.per]) : (plus ? Math.round(PACK_PR[x.id][x.per] * (1 - PPLUS)) : PACK_PR[x.id][x.per]);
    const amount = items.reduce((t, x) => t + one(x) + (upd ? (x.id === "all" ? UPB : UPA) : 0), 0);
    const lenOf = (per: number) => PER_MONTHS[per] === 0 ? "lifetime" : PER_MONTHS[per] === 12 ? "1 year" : `${PER_MONTHS[per]} months`;
    const desc = "ONEHARDSET " + items.map((x) => `${NAMES[x.id]} (${lenOf(x.per)})`).join(", ") + (upd ? " + updates" : "");
    return { amount, item: "packs-" + items.map((x) => `${x.id}${x.per}`).join("-") + (upd ? "-u" : ""), desc: desc.slice(0, 250), meta: { kind: "packs", items, upd, plus } };
  }
  return null;
}

// Discount codes (promo_codes). scope: all = books and plan, plan = plan only, books = books only.
// kind: pct / fixed (amount off) / price (final books price, books only).
async function codeRow(db: ReturnType<typeof admin>, raw: unknown, spent = false) {
  const code = String(raw ?? "").trim().toUpperCase();
  if (!code) return null;
  const { data: c } = await db.from("promo_codes").select("*").eq("code", code).maybeSingle();
  if (!c || !c.active) return false;
  if (c.exp && c.exp < ymd(new Date())) return false;
  if (!spent && c.max_uses && c.uses >= c.max_uses) return false;
  return c;
}
const cut = (c: any, base: number) => {
  const v = Number(c.value);
  const a = c.kind === "pct" ? Math.round(base * (1 - v / 100)) : c.kind === "fixed" ? base - v : v;
  return Math.max(1, Math.min(base, Math.round(a)));
};
const forBooks = (c: any) => c.scope !== "plan";
const forPlan = (c: any) => c.scope !== "books" && c.kind !== "price";

// Books price after a code. Returns p unchanged when there's no code or it doesn't cover books, null when the code is invalid.
async function withCode(db: ReturnType<typeof admin>, p: any, raw: unknown, spent = false) {
  const c = await codeRow(db, raw, spent);
  if (c === null) return p;
  if (c === false) return null;
  if (!forBooks(c)) return p;
  if (c.min && p.amount < Number(c.min)) return p;
  const amount = cut(c, p.amount);
  return { ...p, amount, base: p.amount, meta: { ...p.meta, code: c.code, base: p.amount } };
}

// Plan price after a code: { amount, code } (code empty when the code doesn't change the plan), null when invalid.
async function planCode(db: ReturnType<typeof admin>, tier: string, plan: string, raw: unknown) {
  const base = TIERP[tier][plan];
  const c = await codeRow(db, raw);
  if (c === null) return { amount: base, code: "" };
  if (c === false) return null;
  if (!forPlan(c) || (c.min && base < Number(c.min))) return { amount: base, code: "" };
  return { amount: cut(c, base), code: c.code as string };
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
  if (m.kind === "packs") { for (const x of m.items || []) await grant(db, uid, { kind: "pack", id: x.id, per: x.per, upd: !!m.upd }); return; }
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


// ---------- training subscriptions (Moyasar Subscriptions, 14-day trial) ----------
const TRIAL_DAYS = 14;
const LIVE_ST = ["trialing", "active", "past_due"];
const mode = (sk: string) => (sk.startsWith("sk_live") ? "live" : "test");

async function userFrom(req: Request) {
  const auth = req.headers.get("Authorization") ?? "";
  const uc = createClient(SB_URL, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: u } = await uc.auth.getUser();
  return u?.user ?? null;
}

async function ensurePlan(sk: string, db: ReturnType<typeof admin>, tier: string, plan: string, amt?: number) {
  const amount = amt ?? TIERP[tier][plan];
  const key = `${mode(sk)}:${tier}-${plan}` + (amount !== TIERP[tier][plan] ? `:${amount}` : "");
  const { data: row } = await db.from("moyasar_plans").select("plan_id").eq("key", key).maybeSingle();
  if (row?.plan_id) return row.plan_id as string;
  const r = await moyasar(sk, "/plans", {
    method: "POST",
    body: JSON.stringify({
      name: `ONEHARDSET ${tier === "plus" ? "Plus" : "Standard"} – ${plan === "y" ? "Yearly" : "Monthly"}`,
      amount: amount * 100,
      currency: "SAR",
      interval: plan === "y" ? "year" : "month",
      interval_count: 1,
      trial_days: TRIAL_DAYS,
      metadata: { key },
    }),
  });
  if (!r.ok || !r.body?.id) console.error("plan_create", r.status, JSON.stringify(r.body));
  if (!r.ok || !r.body?.id) throw new Error("plan_" + r.status + (r.body?.message ? ":" + r.body.message : ""));
  await db.from("moyasar_plans").upsert({ key, plan_id: r.body.id });
  return r.body.id as string;
}

// Copy Moyasar's view of a subscription into our table.
async function syncOne(sk: string, db: ReturnType<typeof admin>, rowId: string, mid: string) {
  const r = await moyasar(sk, `/subscriptions/${mid}`);
  if (!r.ok) return null;
  const m = r.body;
  const end = m.current_period_end || m.trial_ends_at || null;
  const upd = {
    status: m.status,
    trial_ends_at: m.trial_ends_at ?? null,
    current_period_end: m.current_period_end ?? null,
    cancel_at_period_end: !!m.cancel_at_period_end,
    ends_at: end ? String(end).slice(0, 10) : null,
    updated_at: new Date().toISOString(),
  };
  await db.from("subscriptions").update(upd).eq("id", rowId);
  return upd;
}

async function subSync(sk: string, db: ReturnType<typeof admin>, uid: string) {
  const { data: rows } = await db.from("subscriptions").select("id,moyasar_id,plan,tier,status,created_at")
    .eq("user_id", uid).not("moyasar_id", "is", null).order("created_at", { ascending: false }).limit(5);
  let best: any = null;
  for (const row of rows ?? []) {
    if (["canceled", "expired"].includes(row.status)) continue;
    const u = await syncOne(sk, db, row.id, row.moyasar_id);
    const cur = { ...row, ...(u ?? {}) };
    if (!best || (LIVE_ST.includes(cur.status) && !LIVE_ST.includes(best.status))) best = cur;
  }
  if (!best && rows?.length) best = rows[0];
  if (!best) return { status: "none" };
  return {
    status: best.status, tier: best.tier, plan: best.plan, moyasar_id: best.moyasar_id,
    trial_ends_at: best.trial_ends_at ?? null, current_period_end: best.current_period_end ?? null,
    cancel_at_period_end: !!best.cancel_at_period_end, access: LIVE_ST.includes(best.status),
  };
}

async function subAction(sk: string, req: Request, b: any) {
  const user = await userFrom(req);
  if (!user) return { status: 401, body: { error: "auth" } };
  const db = admin();

  if (b.action === "sub_sync") return { status: 200, body: await subSync(sk, db, user.id) };

  if (b.action === "sub_start") {
    const tier = String(b.tier), plan = String(b.plan), origin = String(b.origin || "");
    if (!TIERP[tier]?.[plan]) return { status: 400, body: { error: "plan" } };
    if (!ORIGIN_OK(origin)) return { status: 400, body: { error: "origin" } };
    const cur = await subSync(sk, db, user.id);
    if ((cur as any).access) return { status: 200, body: { already: true, ...cur } };
    const pc = await planCode(db, tier, plan, b.code);
    if (!pc) return { status: 400, body: { error: "code" } };
    const planId = await ensurePlan(sk, db, tier, plan, pc.amount);
    const { data: prof } = await db.from("profiles").select("name,phone").eq("id", user.id).maybeSingle();
    const { data: row, error: re } = await db.from("subscriptions").insert({ user_id: user.id, plan, tier, status: "initiated", code: pc.code || null }).select("id").single();
    if (re || !row) return { status: 500, body: { error: "row_" + re?.code } };
    const r = await moyasar(sk, "/subscriptions", {
      method: "POST",
      body: JSON.stringify({
        plan_id: planId,
        given_id: row.id,
        customer_email: user.email,
        customer_name: prof?.name || (user.email ?? "").split("@")[0],
        success_url: `${origin}/?ms=1`,
        back_url: `${origin}/?ms=0`,
        metadata: { user_id: user.id, row: row.id },
      }),
    });
    if (!r.ok || !r.body?.id) {
      console.error("sub_create", r.status, JSON.stringify(r.body));
      await db.from("subscriptions").update({ status: "failed" }).eq("id", row.id);
      return { status: 502, body: { error: "moyasar_" + r.status, detail: r.body?.message ?? null } };
    }
    await db.from("subscriptions").update({ moyasar_id: r.body.id }).eq("id", row.id);
    if (pc.code) await db.rpc("promo_use", { c: pc.code });
    return { status: 200, body: { ok: true, amount: pc.amount, id: r.body.id, url: `https://checkout.moyasar.com/subscriptions/${r.body.id}` } };
  }

  // Price check for a discount code before paying (books only).
  if (b.action === "sub_code") {
    const tier = String(b.tier), plan = String(b.plan);
    const c = await codeRow(db, b.code);
    if (!c) return { status: 200, body: { ok: false } };
    const out: any = { ok: true, code: c.code };
    if (TIERP[tier]?.[plan]) { const pc = await planCode(db, tier, plan, c.code); if (pc) out.plan = { amount: pc.amount, base: TIERP[tier][plan] }; }
    const items = Array.isArray(b.items) ? b.items : [];
    if (items.length) {
      // Books are priced as they'll be at payment time: yearly Plus gets the member price once the trial starts.
      const p0 = await price(db, user.id, { kind: "packs", items });
      if (p0) {
        const plusNow = tier === "plus" && plan === "y" && !p0.meta.plus;
        const p1 = plusNow ? { ...p0, amount: (p0.meta.items as any[]).reduce((t: number, x: any) => t + (x.id === "all" ? PBUNP[x.per] : Math.round(PACK_PR[x.id][x.per] * (1 - PPLUS))) + (p0.meta.upd ? (x.id === "all" ? UPB : UPA) : 0), 0) } : p0;
        const p = await withCode(db, p1, c.code);
        if (p) out.books = { amount: p.amount, base: p1.amount };
      }
    }
    const changed = (out.plan && out.plan.amount !== out.plan.base) || (out.books && out.books.amount !== out.books.base);
    if (!changed) return { status: 200, body: { ok: false, why: "scope" } };
    return { status: 200, body: out };
  }

  // Books bought together with a trial: charged right away to the card the subscription just saved.
  if (b.action === "sub_books") {
    const origin = String(b.origin || "");
    if (!ORIGIN_OK(origin)) return { status: 400, body: { error: "origin" } };
    const cur: any = await subSync(sk, db, user.id);
    if (!cur.access || !cur.moyasar_id) return { status: 400, body: { error: "no_sub" } };
    const sr = await moyasar(sk, `/subscriptions/${cur.moyasar_id}`);
    const token = sr.body?.token_id;
    if (!token) return { status: 409, body: { error: "no_token" } };
    const p0 = await price(db, user.id, { kind: "packs", items: b.items });
    if (!p0) return { status: 400, body: { error: "item" } };
    // A code already counted when this trial started (plan + books) stays usable for the books.
    const { data: sc } = await db.from("subscriptions").select("code").eq("moyasar_id", cur.moyasar_id).maybeSingle();
    const want = String(b.code ?? "").trim().toUpperCase(), spent = !!want && sc?.code === want;
    const p = await withCode(db, p0, b.code, spent);
    if (!p) return { status: 400, body: { error: "code" } };
    const meta: any = { ...p.meta, via: "payment" };
    if (spent) meta.counted = true;
    const { data: o, error: oe } = await db.from("orders").insert({ user_id: user.id, item: p.item, amount: p.amount, status: "pending", meta }).select("id").single();
    if (oe || !o) return { status: 500, body: { error: "order_" + oe?.code } };
    const pr = await moyasar(sk, "/payments", {
      method: "POST",
      body: JSON.stringify({
        amount: p.amount * 100,
        currency: "SAR",
        description: p.desc,
        callback_url: `${origin}/?mp=${o.id}`,
        source: { type: "token", token },
        metadata: { order_id: o.id, user_id: user.id, item: p.item },
      }),
    });
    if (!pr.ok || !pr.body?.id) {
      console.error("books_pay", pr.status, JSON.stringify(pr.body));
      await db.from("orders").update({ status: "failed" }).eq("id", o.id);
      return { status: 502, body: { error: "moyasar_" + pr.status, detail: pr.body?.message ?? null } };
    }
    await db.from("orders").update({ payment_id: pr.body.id }).eq("id", o.id);
    if (pr.body.status === "paid") {
      const c = await confirm(sk, pr.body.id);
      return { status: c.status === 200 ? 200 : c.status, body: { ok: c.status === 200, paid: true, amount: p.amount } };
    }
    const url = pr.body.source?.transaction_url;
    if (pr.body.status === "initiated" && url) return { status: 200, body: { ok: true, url } };
    await db.from("orders").update({ status: "failed" }).eq("id", o.id);
    return { status: 402, body: { error: "declined", detail: pr.body.source?.message ?? null } };
  }

  if (b.action === "sub_cancel" || b.action === "sub_resume") {
    const cur: any = await subSync(sk, db, user.id);
    if (!cur.moyasar_id || !cur.access) return { status: 400, body: { error: "no_sub" } };
    const path = b.action === "sub_cancel" ? "cancel" : "reactivate";
    const r = await moyasar(sk, `/subscriptions/${cur.moyasar_id}/${path}`, {
      method: "PUT",
      body: b.action === "sub_cancel" ? JSON.stringify({ at_period_end: true }) : undefined,
    });
    if (!r.ok) return { status: 502, body: { error: "moyasar_" + r.status, detail: r.body?.message ?? null } };
    return { status: 200, body: await subSync(sk, db, user.id) };
  }
  return { status: 400, body: { error: "action" } };
}

// Re-check an invoice with Moyasar and grant once. Never trusts the caller's payload.
async function confirm(sk: string, invoiceId: string) {
  const db = admin();
  const { data: o } = await db.from("orders").select("id,user_id,amount,status,meta").eq("payment_id", invoiceId).maybeSingle();
  if (!o) return { status: 404, body: { error: "order" } };
  if (o.status === "paid") return { status: 200, body: { ok: true, repeated: true, kind: o.meta?.kind } };
  const r = await moyasar(sk, o.meta?.via === "payment" ? `/payments/${invoiceId}` : `/invoices/${invoiceId}`);
  if (!r.ok) return { status: 502, body: { error: "moyasar_" + r.status } };
  const inv = r.body;
  if (inv.status !== "paid") return { status: 402, body: { error: "not_paid", status: inv.status } };
  if (inv.currency !== "SAR" || inv.amount !== Math.round(Number(o.amount) * 100)) return { status: 402, body: { error: "amount_mismatch" } };
  if (inv.metadata?.order_id !== o.id || inv.metadata?.user_id !== o.user_id) return { status: 403, body: { error: "owner_mismatch" } };
  // Claim the order first so two parallel confirms can't both grant.
  const { data: claimed } = await db.from("orders").update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", o.id).eq("status", "pending").select("id");
  if (!claimed || !claimed.length) return { status: 200, body: { ok: true, repeated: true, kind: o.meta?.kind } };
  try { await grant(db, o.user_id, o.meta); if (o.meta?.code && !o.meta?.counted) await db.rpc("promo_use", { c: o.meta.code }); }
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

  if (typeof b.action === "string" && b.action.startsWith("sub_")) {
    try { const r = await subAction(sk, req, b); return json(r.body, r.status); }
    catch (e) { console.error("sub_action", b.action, String((e as Error).message)); return json({ error: String((e as Error).message) }, 500); }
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
    const p0 = await price(db, user.id, b);
    if (!p0) return json({ error: "item" }, 400);
    const p = await withCode(db, p0, b.code);
    if (!p) return json({ error: "code" }, 400);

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
