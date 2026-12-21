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
const flags = ["expired", "sponsored", "localOnly", "noButtons", "pause"];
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
