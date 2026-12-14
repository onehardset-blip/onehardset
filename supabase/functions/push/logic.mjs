// Which notifications are due for one device right now. Pure, so it runs under node and Deno.
const MSG = {
  weigh: { ar: ["صباح الخير ⚖️", "وزنك على الريق قبل ما تاكل أو تشرب."], en: ["Good morning ⚖️", "Weigh in fasted, before food or drink."] },
  train: { ar: ["موعدنا اليوم 💪", "تمرينك ينتظرك، افتح «اليوم» وابدأ."], en: ["Training time 💪", "Your session is ready, open Today and start."] },
  food: { ar: ["هدّي يا وحش 🍽️", "أكلت أغلب سعرات يومك بدري، خلّ لباقي اليوم."], en: ["Easy there 🍽️", "Most of today's calories are gone already; save some for later."] },
  steps: { ar: ["تحرّك شوي 🚶", "خطواتك اليوم قليلة أو ما سجلتها."], en: ["Time to move 🚶", "Today's steps are low or not logged yet."] }
};

export function localNow(date, tz) {
  let p;
  try {
    p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  } catch (e) {
    return localNow(date, "Asia/Riyadh");
  }
  const g = t => p.find(x => x.type === t).value;
  const day = `${g("year")}-${g("month")}-${g("day")}`;
  return { day, min: +g("hour") * 60 + +g("minute"), dow: new Date(day + "T12:00:00Z").getUTCDay() };
}

const hm = s => { const [h, m] = String(s || "").split(":").map(Number); return Number.isFinite(h) ? h * 60 + (m || 0) : null; };

export function due(sub, data, date = new Date()) {
  const n = localNow(date, sub.tz), d = data || {}, out = [];
  const lang = sub.lang === "en" ? "en" : "ar";
  const add = kind => out.push({ kind, day: n.day, title: MSG[kind][lang][0], body: MSG[kind][lang][1], lang, tag: "ohs-" + kind });
  const inWindow = start => start != null && n.min >= start && n.min < start + 60;

  if (inWindow(7 * 60) && !((d.cut && d.cut.w) || {})[n.day]) add("weigh");

  const trained = (d.sessions || []).some(s => s.d === n.day);
  if (inWindow(hm(sub.train_time)) && (sub.train_days || []).includes(n.dow) && !trained) add("train");

  const cal = +(((d.daily || {})[n.day] || {}).cal) || 0;
  if (sub.cal_target > 0 && n.min >= 6 * 60 && n.min < 14 * 60 && cal >= 0.7 * sub.cal_target) add("food");

  const steps = +(((d.cut && d.cut.st) || {})[n.day]) || 0;
  if (inWindow(19 * 60) && sub.step_goal > 0 && steps < 0.4 * sub.step_goal) add("steps");

  return out;
}
