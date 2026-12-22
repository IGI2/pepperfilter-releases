"use strict";
const api = globalThis.browser ?? globalThis.chrome;
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ł/g, "l")
    .replace(/\s+/g, " ")
    .trim();
const rows = (s) =>
  (s || "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
const dealId = (row) => row.split(/\s/)[0];
const withoutDeal = (list, id) => rows(list).filter(row => dealId(row) !== id).join("\n");
const lines = (s) => rows(s).map(norm);
const textKeys = [
  "stores",
  "titles",
  "users",
  "keep",
  "minimum",
  "skipped",
  "restored",
  "low",
  "high",
  "discount",
  "cities",
  "categories",
  "logic",
  "regex",
];
// Fixed local presets. Broad topics include their narrower children.
// Keep these independent from the user's free-form category and title lists.
const topics = [
  {
    key: "hideTravel", pl: "Podróże i wakacje", en: "Travel and holidays",
    group: /^(podroze|turystyka|wakacje|wczasy|wycieczki|loty|bilety lotnicze|noclegi|hotele|podroze i wakacje)$/,
    title: /\b(wakacje (w|na|z)|^wakacje|wczasy|wycieczka (do|na|objazdowa)|all inclusive|loty (z|do|na)|bilet lotniczy|bilety lotnicze|noclegi? (w|na)|\d+ nocy)\b/,
  },
  {
    key: "hideLastMinute", parent: "hideTravel", pl: "Last minute", en: "Last minute",
    group: /^last minute$/,
    title: /\blast[\s–—-]*minute\b/,
  },
  {
    key: "hideMoto", pl: "Motoryzacja", en: "Motoring",
    group: /^(motoryzacja|motocykle|opony|czesci samochodowe|akcesoria samochodowe|oleje silnikowe|paliwa)$/,
    title: /\b(opony (zimowe|letnie|caloroczne)|olej silnikowy|wycieraczki samochodowe|wideorejestrator|motocykl|klocki hamulcowe)\b/,
  },
  {
    key: "hideCars", parent: "hideMoto", pl: "Samochody", en: "Cars",
    group: /^(samochody( osobowe| elektryczne| nowe| uzywane)?|auta|leasing samochodow)$/,
    title: /\b(samochod (osobowy|elektryczny|hybrydowy)|auto (elektryczne|hybrydowe)|leasing (auta|samochodu)|wynajem dlugoterminowy|tesla model [3ysx]|toyota (corolla|yaris|rav4)|skoda (octavia|fabia|superb)|audi [aq]\d|dacia (duster|sandero)|kia sportage|(?:vw|volkswagen) (golf|passat))\b|^samochody?$/,
    exclude: /\b(lego|hot wheels|resorak|zabawka|zdalnie sterowany|rc|dla dzieci|pokrowiec|pokrowce|dywaniki|wycieraczki|opony|felgi|klocki|filtr|filtry|ladowarka|uchwyt|etui|bagaznik|mata|czesci|akcesoria|radio|kluczyk|do auta|do samochodu|do audi|do tesli|do toyoty|do skody|do vw|do bmw|do volkswagena|oslona|uchwyty|kable|kabel|ladowarki|stacja ladowania|lusterko|chlapacze|android auto|model w skali)\b|\b1:\d+/,
  },
  {
    key: "hideGames", pl: "Gry", en: "Games",
    group: /^(gry( i konsole| komputerowe| wideo| planszowe| na .+)?|gaming|planszowki|steam|playstation|xbox)$/,
    title: /\b(gra (na|planszowa|karciana|komputerowa)|steam key|epic games|xbox game pass|playstation plus)\b|\[(steam|ps5|xbox)\]/,
  },
  {
    key: "hideKids", pl: "Artykuły dla dzieci", en: "Kids and baby",
    group: /^(dzieci|dla dzieci|dziecko|zabawki|pieluchy|artykuly dla dzieci|niemowle|klocki lego)$/,
    title: /\b(pieluchy|pieluszki|pampers|wozek dzieciecy|dla (dzieci|niemowlat)|zabawki|lego)\b/,
  },
  {
    key: "hideFashion", pl: "Moda", en: "Fashion",
    group: /^(moda|ubrania|odziez( meska| damska)?|obuwie|buty|moda damska|moda meska)$/,
    title: /\b(buty (meskie|damskie|sportowe)|bluza|kurtka|sukienka|koszulka|jeansy|sneakersy)\b/,
  },
  {
    key: "hideFood", pl: "Żywność", en: "Food",
    group: /^(zywnosc|jedzenie( i napoje)?|artykuly spozywcze|produkty spozywcze|slodycze|nabial|kawa|herbata|mieso)$/,
    title: /\b(kawa (ziarnista|mielona|rozpuszczalna)|czekolada|mleko uht|maslo ekstra|oliwa z oliwek|piers z kurczaka|jogurt)\b/,
  },
];
const flags = [...topics.map(t => t.key), "expired", "sponsored", "localOnly", "noButtons", "pause"];
const polish = (c) => c.language !== "en";
function compileAdvanced(c) {
  const logic = lines(c.logic).map((row) =>
    row.split("&").map((s) => s.trim()),
  );
  if (logic.some((parts) => parts.some((x) => !x || x === "!")))
    throw Error("AND");
  const patterns = rows(c.regex);
  if (patterns.length > 30 || patterns.some((r) => r.length > 160))
    throw Error("RE2");
  const re = patterns.map((r) => RE2JS.compile(r, RE2JS.CASE_INSENSITIVE));
  return (title, label) =>
    logic.some((parts) =>
      parts.every((x) =>
        x.startsWith("!")
          ? !title.includes(x.slice(1).trim())
          : title.includes(x),
      ),
    ) || re.some((r) => r.matcher(label).find());
}
function validate(c) {
  if (
    !c ||
    typeof c !== "object" ||
    !["stores", "titles", "users", "keep"].every(
      (k) => typeof c[k] === "string",
    ) ||
    textKeys.some((k) => k in c && typeof c[k] !== "string") ||
    flags.some((k) => k in c && typeof c[k] !== "boolean")
  )
    throw Error("JSON");
  for (const k of ["low", "high", "minimum", "discount"]) {
    if (
      c[k] &&
      (!Number.isFinite(+c[k]) ||
        (k !== "minimum" && +c[k] < 0) ||
        (k === "discount" && +c[k] > 100))
    )
      throw Error(k);
  }
  if (c.low && c.high && +c.low > +c.high) throw Error("min > max");
  compileAdvanced(c);
  return Object.fromEntries(
    [...textKeys, ...flags, "theme", "language"]
      .filter(
        (k) =>
          Object.hasOwn(c, k) &&
          (typeof c[k] === "string" || typeof c[k] === "boolean"),
      )
      .map((k) => [k, c[k]]),
  );
}
