const { JSDOM } = require("jsdom"),
  assert = require("node:assert/strict"),
  fs = require("fs");
const card = (title, shop, user, path = "/promocje/abc") =>
  `<article class="thread"><a class="thread-title" href="${path}">${title}</a><a class="link text--b overflow--wrap-off">${shop}</a><span class="overflow--ellipsis size--all-xs">Dodane przez ${user}</span></article>`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function testFailedImport(dir, read) {
  const safari = dir.endsWith("safari");
  const w = new JSDOM(read("options.html"), {
    url: (safari ? "safari-web-extension" : "https") + "://local/options.html",
    runScripts: "outside-only",
  }).window;
  const q = (id) => w.document.getElementById(id);
  const original = { stores: "", users: "", keep: "", titles: "TCL" };
  const backup = { ...original, titles: "Hisense", pause: true, language: "en", theme: "dark" };
  let config = original, fail = true;
  const titlesAtWrite = [];
  w[dir.endsWith("firefox") ? "browser" : "chrome"] = {
    storage: {
      local: {
        get: async () => ({ config, profiles: [{ name: "Test", data: backup }] }),
        set: async (data) => {
          titlesAtWrite.push(q("titles").value);
          if (fail) throw Error("Storage unavailable");
          config = data.config;
        },
      },
      sync: { get: async () => ({ remote: backup }) },
      onChanged: { addListener() {} },
    },
  };
  await w.eval(read("engine.js") + "\n" + read("panel.js"));
  const json = JSON.stringify(backup);
  Object.defineProperty(q("file"), "files", {
    value: [{ size: json.length, text: async () => json }],
  });
  w.confirm = () => true;
  const imports = [q("file").onchange, q("restore").onclick];
  if (!safari) imports.push(q("pull").onclick);
  for (const apply of imports) {
    await apply();
    assert.equal(config, original);
    assert.equal(q("titles").value, "TCL");
    assert.deepEqual(titlesAtWrite.splice(0), ["TCL"]);
    assert.equal(q("active").checked, true);
    assert.equal(q("state").textContent, "Włączone");
    assert.equal(w.document.documentElement.lang, "pl");
    assert(!w.document.body.classList.contains("dark"));
    assert.equal(q("status").textContent, "Błąd zapisu");
  }
  // A later autosave must not silently apply the rejected import.
  fail = false;
  q("expired").checked = true;
  await q("expired").oninput();
  assert.equal(config.expired, true);
  assert.equal(config.titles, "TCL");
  assert.equal(config.pause, false);
  await q("file").onchange();
  assert.equal(config.titles, "Hisense");
  assert.equal(config.expired, false);
  assert.equal(q("titles").value, "Hisense");
  assert.equal(q("active").checked, false);
  assert(w.document.body.classList.contains("dark"));
  assert.equal(q("status").textContent, "Saved");
  w.close();
}

async function test(dir) {
  const read = (f) => fs.readFileSync(dir + "/" + f, "utf8");
  await testFailedImport(dir, read);
  const runtime = {
    id: "local",
    onMessage: {addListener(fn) { runtime.listener = fn; }},
    openOptionsPage: async () => { runtime.opened = true; }
  };
  require("node:vm").runInNewContext(read("background.js"), {chrome: {runtime}});
  const sender = {id: "local", tab: {}};
  assert.equal(runtime.listener("stats", sender), undefined);
  assert.equal(runtime.listener("pepperfilter:options", {id:"other",tab:{}}), undefined);
  assert(!runtime.opened);
  assert(await new Promise(resolve => runtime.listener("pepperfilter:options", sender, resolve)));
  assert(runtime.opened);
  let config,
    listeners = [],
    send;
  const api = {
    storage: {
      sync: {},
      local: {
        get: async () => ({ config }),
        set: async (o) => {
          config = o.config;
          listeners.forEach((l) =>
            l({ config: { newValue: config } }, "local"),
          );
        },
      },
      onChanged: { addListener: (l) => listeners.push(l) },
    },
    tabs: {
      query: async () => [{ id: 1 }],
      sendMessage: async (id, m) =>
        new Promise((resolve) => send(m, {}, resolve)),
    },
    runtime: { onMessage: { addListener: (l) => (send = l) } },
  };
  const roots = new WeakMap();
  function make(html, js) {
    const w = new JSDOM(html, {
      url: js === "panel.js" && dir.endsWith("safari") ? "safari-web-extension://local/panel.html" : "https://www.pepper.pl/",
      runScripts: "outside-only",
    }).window;
    w[dir.endsWith("firefox") ? "browser" : "chrome"] = api;
    // Keep references for testing without changing the shipped closed shadow roots.
    const attach = w.Element.prototype.attachShadow;
    w.Element.prototype.attachShadow = function (options) {
      const root = attach.call(this, options);
      roots.set(this, root);
      return root;
    };
    w.eval(read("engine.js") + "\n" + read(js));
    return w;
  }
  const tabs = [1, 2].map(() =>
    make(
      card("A", "Allegro", "a") +
        card("Bravia 9", "Allegro", "a") +
        card("ETUI", "B", "c") +
        card("Allegro", "Amazon", "d") +
        card("E", "B", "Żółć") +
        card("etui", "B", "c", "/dyskusji/test"),
      "filter.js",
    ),
  );
  let p = make(read("panel.html"), "panel.js"),
    q = (s) => p.document.querySelector(s);
  await wait(30);
  const check = (s) =>
    tabs.forEach((w) =>
      assert.equal(
        [...w.document.querySelectorAll("article")]
          .map((e) => Number(e.style.display === "none"))
          .join(""),
        s,
      ),
    );
  check("000000");
  // Title separators must not affect stores, author names, IDs or RE2 syntax.
  const submitTerms = async (value) => {
    q("#term").value = value;
    await q("#phrase").onsubmit(new p.Event("submit"));
  };
  await submitTerms(" , \n, ");
  assert.equal(config, undefined);
  await submitTerms(" ETUI,bravia 9, ,\r\n Etui\nBRAVIA   9,");
  assert.equal(config.titles, "ETUI\nbravia 9");
  assert.equal(q("#term").value, "");
  check("011000");
  await submitTerms("etui, Allegro, żółć, ZOLC");
  assert.equal(config.titles, "ETUI\nbravia 9\nAllegro\nżółć");
  check("011100");
  const before = config;
  await submitTerms("etui, allegro");
  assert.equal(config, before);
  q("#titles").value = " etui, bravia 9\nALLEGRO,, ";
  q("#keep").value = "TCL, BRAviA 9\netui";
  await q("#keep").oninput();
  check("000000");
  assert.equal(q("#sync").hidden, dir.endsWith("safari"));
  assert.equal(q("#localOnlyNote").hidden, !dir.endsWith("safari"));
  p.confirm = () => false;
  await q("#split-titles").onclick();
  assert.equal(config.titles, " etui, bravia 9\nALLEGRO,, ");
  p.confirm = () => true;
  await q("#split-titles").onclick();
  check("010100");
  await q("#split-keep").onclick();
  check("000100");
  q("#titles").value = "ETUI, Allegro\n1,5 l";
  await q("#titles").oninput();
  await submitTerms("1,5 l, Allegro, 3,5 mm");
  assert.equal(config.titles, "ETUI, Allegro\n1,5 l\nAllegro\n3,5 mm");
  check("000100");
  await api.storage.local.set({config: {
    titles: ", ,", stores: "Allegro,Amazon", users: "a,c",
    skipped: "12345 TV, TCL", regex: "^ETU[I]{1,2}$"
  }});
  check("001000");
  await api.storage.local.set({ config: {} });
  check("000000");
  const click = (button) => button.onclick({
    isTrusted: true, detail: 1, stopPropagation() {}, preventDefault() {},
  });
  const notice = (view) => roots.get(view.document.querySelector(".pepperfilter-undo"));
  const menu = (index) => {
    const host = tabs[0].document.querySelectorAll(".pepperfilter-actions")[index];
    const popover = roots.get(host).querySelector("[popover]");
    popover.hidePopover = () => {};
    return popover;
  };
  const block = async (index, label) => {
    const buttons = [...menu(index).querySelectorAll("button")];
    await click(buttons.find((b) => b.textContent === label));
  };
  await api.storage.local.set({ config: { stores: "  Outlet  \n", users: "other" } });
  await block(0, "Blokuj sklep");
  check("110000");
  assert(!notice(tabs[1]));
  const undoStore = notice(tabs[0]).querySelector("button");
  undoStore.click(); // A synthetic page click must not change settings.
  assert.match(config.stores, /Allegro/);
  await api.storage.local.set({ config: { ...config, titles: "bravia" } });
  await click(undoStore);
  check("010000");
  assert.equal(config.stores, "  Outlet  \n");
  assert.equal(config.titles, "bravia");
  assert(!notice(tabs[0]));

  await block(3, "Blokuj autora");
  check("010100");
  assert.equal(config.users, "other\nd");
  const undoUser = notice(tabs[0]).querySelector("button");
  const write = api.storage.local.set;
  api.storage.local.set = async () => { throw Error("Storage unavailable"); };
  await click(undoUser);
  assert.match(notice(tabs[0]).querySelector("span").textContent, /Błąd zapisu/);
  assert.equal(config.users, "other\nd");
  api.storage.local.set = write;
  await click(undoUser);
  assert.equal(config.users, "other");
  check("010000");

  await api.storage.local.set({ config: { stores: "allegro", language: "en" } });
  q("#pick").value = "Allegro";
  await q("#pick").onchange();
  assert(!notice(p));
  assert.equal(config.stores, "allegro");
  q("#pick").value = "Amazon";
  await q("#pick").onchange();
  const undoPick = notice(p).querySelector("button");
  assert.equal(undoPick.textContent, "Undo");
  await click(undoPick);
  assert.equal(config.stores, "allegro");
  assert.equal(q("#stores").value, "allegro");
  await block(3, "Block store");
  const stale = notice(tabs[0]).querySelector("button");
  await api.storage.local.set({ config: { stores: "new list" } });
  await click(stale);
  assert.equal(config.stores, "new list");
  assert(!notice(tabs[0]));
  await api.storage.local.set({ config: {} });
  q("select").value = "Allegro";
  await q("select").onchange();
  q("#titles").value = "etui";
  q("#keep").value = "bravia 9";
  q("#users").value = "zolc";
  await q("#users").oninput();
  check("101010");
  tabs.forEach((w) =>
    w.document.body.insertAdjacentHTML("beforeend", card("X", "Allegro", "d")),
  );
  await wait(280);
  check("1010101");
  assert.match(q("#stats").textContent, /4 z 6/);
  p = make(read("panel.html"), "panel.js");
  await wait(20);
  assert.equal(q("#users").value, "zolc");
  const c = JSON.stringify(config);
  q("#active").checked = false;
  await q("#active").oninput();
  check("0000000");
  p.confirm = () => true;
  Object.defineProperty(q("#file"), "files", {
    value: [{ size: c.length, text: async () => c }],
  });
  await q("#file").onchange();
  check("1010101");
  for (const w of tabs) {
    const a = w.document.querySelectorAll("article")[3];
    a.id = "thread_123456";
    a.insertAdjacentHTML(
      "beforeend",
      '<span class="overflow--wrap-off">−10°</span>',
    );
  }
  q("#minimum").value = "0";
  await q("#minimum").oninput();
  check("1011101");
  q("#minimum").value = "-10";
  await q("#minimum").oninput();
  check("1010101");
  await wait(300);
  q("#deals").value = "123456";
  q("#deals").onchange();
  check("1011101");
  await wait(300);
  assert.match(q("#reasons").textContent, /Wybrana okazja/);
  assert.equal(q("#reasons .dealRow button").textContent, "Przywróć");
  await q("#reasons .dealRow button").onclick();
  check("1010101");
  assert.match(config.restored, /^123456 /);
  assert.equal(config.skipped, "");
  q("#titles").value += "\nAllegro";
  await q("#titles").oninput();
  check("1010101");
  q("#restored").value = "";
  q("#titles").value = "etui";
  q("#skipped").value = "";
  await q("#skipped").oninput();
  check("1010101");

  const sample = tabs[0].document.querySelectorAll("article")[3];
  sample.insertAdjacentHTML(
    "beforeend",
    '<span class="thread-price">1 250,99 zł</span><span class="overflow--wrap-off">5 zł</span><span class="textBadge">-25%</span><a href="/grupa/rtv">Telewizory</a><span class="thread-local">Lokalnie Toruń</span>',
  );
  const set = async (c) => api.storage.local.set({ config: c });
  const testOne = async (c, hidden) => {
    await set(c);
    assert.equal(sample.style.display === "none", hidden, JSON.stringify(c));
  };
  await testOne({ low: "1000", high: "1250.99", discount: "25" }, false);
  await testOne({ high: "1250" }, true);
  await testOne({ low: "1251" }, true);
  await testOne({ discount: "26" }, true);
  await testOne({ categories: "telewizor" }, true);
  await testOne({ localOnly: true, cities: "Torun" }, false);
  await testOne({ localOnly: true, cities: "Bydgoszcz" }, true);
  await testOne({ logic: "allegro & !smart" }, true);
  await testOne({ logic: "allegro & smart" }, false);
  await testOne({ regex: "^ALL[Ee]gro$" }, true);
  await testOne({ regex: "[invalid" }, false);
  await testOne({ regex: "^All", keep: "ALLEGRO" }, false);
  sample.dataset.sponsored = "true";
  sample.dataset.expired = "true";
  await testOne({ expired: true }, true);
  await testOne({ sponsored: true }, true);
  await testOne({ sponsored: true, pause: true }, false);
  await testOne({ noButtons: true }, false);
  assert(!sample.querySelector(".pepperfilter-actions"));
  await set({});
  const host = sample.querySelector(".thread-title + .pepperfilter-actions");
  assert(host);
  sample.insertAdjacentHTML("afterbegin", '<div class="threadListCard-header"><div class="vote-box"><button>↑</button></div></div>');
  await wait(300);
  assert.equal(sample.querySelector(".vote-box + .pepperfilter-actions"), host);
  assert.equal(sample.querySelectorAll(".pepperfilter-actions").length, 1);
  await testOne({ high: "1" }, true);
  assert.equal(tabs[0].document.querySelector("article").style.display, "");
  assert.equal(
    tabs[0].document.querySelectorAll("article")[5].style.display,
    "",
  );
  sample.querySelector("a.link").outerHTML = '<span class="overflow--wrap-off">Zrealizuj na <span>Sklep ABC</span></span>';
  await testOne({stores:"sklep abc"}, true);
  await testOne({stores:"zrealizuj na"}, false);
  console.log(dir, "PASS");
}
(async () => {
  await test("dist/firefox");
  await test("dist/chromium");
  await test("dist/safari");
})();
