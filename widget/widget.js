// Quick-entry keys for the expense page. The widget keeps no money data: each key opens the page with a word ready in quick entry.
const PAGE = "https://claude.ai/artifact/LXwA2HxqzEHa9mvUjQqDbP";
const KEYS = [
  { k: "coffee", w: "กาแฟ", i: "coffee" },
  { k: "rice", w: "ข้าว", i: "bowl-food" },
  { k: "tea", w: "ชา", i: "tea-bag" },
  { k: "taxi", w: "แท็กซี่", i: "taxi" },
  { k: "shop", w: "ช้อป", i: "shopping-bag" },
  { k: "debt", w: "หนี้", i: "credit-card" },
];
const MORE = [
  { k: "snack", w: "ขนม", i: "cookie" },
  { k: "water", w: "น้ำดื่ม", i: "drop" },
  { k: "power", w: "ค่าไฟ", i: "lightning" },
  { k: "fuel", w: "น้ำมันรถ", i: "gas-pump" },
  { k: "clothes", w: "เสื้อผ้า", i: "t-shirt" },
  { k: "meds", w: "ยา", i: "pill" },
];
const GROUND = { light: "#0F7A5C", dark: "#0A463A" };
const WHITE = "#FFFFFF", SOFT = "#FFFFFFCC";
const KEY = { light: "#FFFFFF", dark: "#17604E" };
const KINK = { light: "#0B4D3B", dark: "#FFFFFF" };
const KICON = { light: "#0F7A5C", dark: "#9FE3CC" };
const MAIN = { light: "#0B4D3B", dark: "#0F7A5C" };
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const WIDE = { maxWidth: "infinity" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

const DAY_FMT = new Map();
const today = ctx => {
  const key = ctx.timeZone;
  if (!DAY_FMT.has(key)) DAY_FMT.set(key, new Intl.DateTimeFormat("th-TH", { weekday: "long", day: "numeric", month: "long", timeZone: ctx.timeZone }));
  return DAY_FMT.get(key).format(new Date(ctx.now));
};
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: WHITE, lineLimit: 1, ...o });
const url = k => PAGE + "#q-" + k;

// a key: icon over its word (tall) or beside it (wide)
const key = (item, h, tall, font = 15) => Link(url(item.k),
  (tall ? VStack : HStack)({ spacing: tall ? 2 : 8, height: h, ...WIDE, background: KEY, cornerRadius: 14, padding: { horizontal: tall ? 4 : 12 }, frameAlign: tall ? "center" : "leading" },
    Icon(item.i, { font: 17, style: "duotone", color: KICON, fill: { light: "#CFEDE2", dark: "#2E7A66" } }),
    Text(item.w, { font, weight: "semibold", color: KINK, lineLimit: 1 })));
const rows = (items, cols, h, tall, gap, font) => VStack({ spacing: gap, ...WIDE },
  Array.from({ length: Math.ceil(items.length / cols) }, (_, r) => HStack({ spacing: gap, ...WIDE }, items.slice(r * cols, r * cols + cols).map(it => key(it, h, tall, font)))));
// the main key: open the page ready to type anything
const mainKey = (h, font = 15, label = "จดรายการอื่น") => Link(PAGE + "#q",
  HStack({ spacing: 6, height: h, padding: { horizontal: 14 }, background: MAIN, cornerRadius: h / 2 },
    Icon("plus", { font: 17, weight: "bold", color: WHITE }), t(label, font, "semibold")));
const head = ctx => VStack({ align: "leading", spacing: 6, ...LEFT },
  t("จดรายจ่าย", 20, "bold"), t(today(ctx), 15, "regular", { color: SOFT }));

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family;
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: WHITE, color: WHITE, lineGap: 3, padding: 4, ...FULL };
    if (f === "small") {
      return VStack({ ...root, align: "leading", spacing: 6 },
        t("จดรายจ่าย", 17, "bold", { height: 22 }),
        VStack({ spacing: 8, ...WIDE },
          HStack({ spacing: 8, ...WIDE }, key(KEYS[0], 42, true, 13), key(KEYS[1], 42, true, 13)),
          HStack({ spacing: 8, ...WIDE }, key(KEYS[3], 42, true, 13),
            Link(PAGE + "#q", VStack({ spacing: 2, height: 42, ...WIDE, background: MAIN, cornerRadius: 14 },
              Icon("plus", { font: 17, weight: "bold", color: WHITE }), t("อื่นๆ", 13, "semibold"))))));
    }
    if (f === "medium") {
      // left: the receipt as the subject's mark, the name and the key for anything else; right: 6 keys
      return HStack({ ...root, align: "top", spacing: 12 },
        VStack({ align: "leading", spacing: 4, width: 92, maxHeight: "infinity" },
          Icon("receipt", { font: 34, style: "duotone", color: WHITE, fill: "#FFFFFF40", label: "ใบเสร็จ" }),
          t("จดรายจ่าย", 17, "bold"),
          Spacer({ minLength: 0 }),
          mainKey(36, 13, "อื่นๆ")),
        rows(KEYS, 3, 57, true, 8, 13));
    }
    const big = f === "extraLarge" || f === "extraWide";
    const left = VStack({ align: "leading", spacing: 12, ...WIDE, maxHeight: "infinity" },
      head(ctx),
      rows(KEYS, 2, 56, false, 8, 17),
      Spacer({ minLength: 0 }),
      HStack({ ...WIDE }, mainKey(44, 17), Spacer({ minLength: 0 })));
    if (!big) return VStack({ ...root, align: "leading", spacing: 0 }, left);
    const more = VStack({ align: "leading", spacing: 8, ...WIDE, maxHeight: f === "extraWide" ? "infinity" : undefined },
      t("หมวดอื่นที่ใช้บ่อย", 15, "semibold", { color: SOFT, padding: { top: f === "extraWide" ? 4 : 0 } }),
      rows(MORE, 2, 44, false, 8, 15),
      f === "extraWide" ? Spacer({ minLength: 0 }) : null);
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 }, left, more);
    return VStack({ ...root, align: "leading", spacing: 20 }, left, more);
  },
};
