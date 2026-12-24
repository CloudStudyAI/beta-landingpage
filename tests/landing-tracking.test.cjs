const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function loadModule(file, dependencies = {}) {
  const source = ts.transpileModule(
    fs.readFileSync(path.join(__dirname, "../", file), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } },
  ).outputText;
  const context = {
    exports: {},
    require: (name) => dependencies[name],
    URL,
    URLSearchParams,
    Date,
    process: { env: {} },
  };
  vm.runInNewContext(source, context);
  return context.exports;
}

const links = loadModule("lib/launch-links.ts");
const tracking = loadModule("lib/landing-tracking.ts", { "./launch-links": links });

function storage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

test("captures only allowlisted, bounded UTMs without URL, email or phone", () => {
  const store = storage();
  const attribution = tracking.captureAttribution(
    store,
    "?utm_source=meta&utm_medium=paid_social&utm_campaign=launch-2026" +
      "&utm_content=alice%40example.com&utm_id=11999999999&utm_term=ignored&email=alice%40example.com" +
      "&redirect=https%3A%2F%2Fexample.com%2Fprivate",
    1_700_000_000,
  );
  assert.deepEqual({ ...attribution.utms }, {
    utm_source: "meta",
    utm_medium: "paid_social",
    utm_campaign: "launch-2026",
  });
  const persisted = store.getItem(tracking.UTM_STORAGE_KEY);
  assert.equal(persisted.includes("alice"), false);
  assert.equal(persisted.includes("http"), false);
  assert.equal(persisted.includes("redirect"), false);
  assert.equal(persisted.includes("utm_term"), false);
});

test("preserves timestamp across visits, expires after 30 days and replaces on a new campaign", () => {
  const store = storage();
  const first = tracking.captureAttribution(store, "?utm_source=meta", 1_700_000_000);
  assert.equal(tracking.captureAttribution(store, "", 1_700_000_000 + 29 * 86400).capturedAt, first.capturedAt);
  assert.equal(tracking.readAttribution(store, 1_700_000_000 + 30 * 86400).capturedAt, first.capturedAt);
  assert.equal(tracking.readAttribution(store, 1_700_000_000 + 30 * 86400 + 1), null);
  assert.equal(store.getItem(tracking.UTM_STORAGE_KEY), null);
  const second = tracking.captureAttribution(store, "?utm_source=search", 1_700_000_000 + 31 * 86400);
  assert.equal(second.utms.utm_source, "search");
  assert.equal(second.capturedAt, 1_700_000_000 + 31 * 86400);
});

test("auth links carry UTMs and capture time without implying app consent", () => {
  const attribution = { capturedAt: 1_700_000_000, utms: { utm_source: "meta", utm_campaign: "launch", utm_id: "ad-123" } };
  const anonymous = new URL(tracking.authHref(links.SIGNUP_URL, attribution, 1_700_000_001));
  assert.equal(anonymous.origin, "https://app.cloudstudy.com.br");
  assert.equal(anonymous.pathname, "/auth");
  assert.equal(anonymous.searchParams.get("utm_source"), "meta");
  assert.equal(anonymous.searchParams.get("utm_id"), "ad-123");
  assert.equal(anonymous.searchParams.get("utm_captured_at"), "1700000000");
  assert.equal(anonymous.searchParams.has("marketing_consent"), false);
  assert.equal(anonymous.searchParams.has("email"), false);

  const accepted = new URL(tracking.authHref(links.LOGIN_URL, attribution, 1_700_000_001));
  assert.equal(accepted.searchParams.get("mode"), "login");
  assert.equal(accepted.searchParams.has("marketing_consent"), false);
  assert.equal(accepted.searchParams.get("utm_captured_at"), "1700000000");
  assert.equal(accepted.searchParams.has("marketing_checkbox"), false);
});

test("free-start links keep pointing to /comecar and carry the same UTMs", () => {
  assert.equal(links.START_URL, "https://app.cloudstudy.com.br/comecar");
  const attribution = { capturedAt: 1_700_000_000, utms: { utm_source: "meta", utm_campaign: "launch" } };
  const url = new URL(tracking.authHref(links.START_URL, attribution, 1_700_000_001));
  assert.equal(url.pathname, "/comecar");
  assert.equal(url.searchParams.get("utm_source"), "meta");
  assert.equal(url.searchParams.get("utm_captured_at"), "1700000000");
  assert.equal(url.searchParams.has("mode"), false);
  assert.equal(new URL(tracking.authHref(`${links.START_URL}?mode=login`, null)).searchParams.has("mode"), false);
});

test("expired attribution is never sent to auth even from an already-open page", () => {
  const attribution = { capturedAt: 1_700_000_000, utms: { utm_source: "meta" } };
  const url = new URL(tracking.authHref(links.SIGNUP_URL, attribution, 1_700_000_000 + 30 * 86400 + 1));
  assert.equal(url.searchParams.has("utm_source"), false);
  assert.equal(url.searchParams.has("utm_captured_at"), false);
});

test("unconsented attribution can pass the current URL without persistent storage", () => {
  const attribution = tracking.attributionFromSearch("?utm_source=meta&utm_campaign=user%40example.com", 1_700_000_000);
  assert.deepEqual({ ...attribution.utms }, { utm_source: "meta" });
});

test("landing Pixel consent uses its own cookie without setting app consent", () => {
  const accepted = tracking.marketingConsentCookie("accepted", "landing.cloudstudy.com.br", true);
  assert.match(accepted, /^cloudstudy_landing_marketing_consent=1;/);
  assert.match(accepted, /Domain=\.cloudstudy\.com\.br/);
  assert.match(accepted, /Secure/);
  assert.equal(tracking.readMarketingConsent("other=x; cloudstudy_landing_marketing_consent=1"), "accepted");
  assert.equal(tracking.readMarketingConsent("cloudstudy_landing_marketing_consent=0"), "rejected");
  assert.equal(tracking.readMarketingConsent("cloudstudy_marketing_consent=1"), null);
  assert.equal(tracking.readMarketingConsent("other=x"), null);

  const local = tracking.marketingConsentCookie("rejected", "localhost", false);
  assert.match(local, /^cloudstudy_landing_marketing_consent=0;/);
  assert.equal(local.includes("Domain="), false);
});

test("the supplementary marketing notice discloses Pixel, CAPI and revocation without editing accepted policy", () => {
  const disclosure = fs.readFileSync(path.join(__dirname, "../app/privacidade/marketing/page.tsx"), "utf8");
  for (const detail of ["Pixel da Meta", "API de Conversões", "30 dias", "Configurações", "única escolha", "nenhum evento da conta é enviado"]) {
    assert.match(disclosure, new RegExp(detail));
  }
});

test("CTA clicks prefer explicit attributes and only accept safe position labels", () => {
  assert.deepEqual({ ...tracking.resolveCta("Qualquer texto", "experimentar", "hero") }, { cta: "experimentar", position: "hero" });
  assert.deepEqual({ ...tracking.resolveCta("Experimentar grátis", "criar_conta", "planos-all-access") }, { cta: "criar_conta", position: "planos-all-access" });
  // posição com texto livre, e-mail ou tamanho excessivo nunca chega ao Pixel
  assert.equal(tracking.resolveCta("x", "experimentar", "alice@example.com").position, null);
  assert.equal(tracking.resolveCta("x", "experimentar", "A".repeat(80)).position, null);
  assert.equal(tracking.resolveCta("x", "experimentar", "Hero Section").position, null);
  // sem atributo, o texto antigo ainda classifica; links de login não são CTA
  assert.equal(tracking.resolveCta("Experimentar grátis").cta, "experimentar");
  assert.equal(tracking.resolveCta("Criar conta").cta, "criar_conta");
  assert.equal(tracking.resolveCta("Entrar"), null);
  assert.equal(tracking.resolveCta("Entrar", "outro", "hero"), null);
});

test("public prices on the landing match the commercial catalog", () => {
  const pricing = loadModule("lib/launch-pricing.ts");
  assert.equal(pricing.ALL_ACCESS_MONTHLY_CENTS, 4990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["CLF-C02"], 12990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["AIF-C01"], 12990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["SAA-C03"], 15990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["SAP-C03"], 15990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["DVA-C03"], 15990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["DEA-C01"], 15990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["SOA-C03"], 15990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["DOP-C02"], 15990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["SCS-C03"], 15990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["AIP-C01"], 15990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["MLA-C02"], 15990);
  assert.equal(pricing.LIFETIME_PRICES_CENTS["AIB-C01"], 12990);
  assert.match(pricing.formatBrl(4990).replace(/\s/g, " "), /^R\$ 49,90$/);
  assert.match(pricing.formatBrl(15990).replace(/\s/g, " "), /^R\$ 159,90$/);
});

test("without a campaign every price is the regular one, and a campaign never raises a price", () => {
  const pricing = loadModule("lib/launch-pricing.ts");
  const regular = { "all-access-monthly": pricing.ALL_ACCESS_MONTHLY_CENTS, ...pricing.LIFETIME_PRICES_CENTS };
  if (pricing.PROMO === null) {
    assert.deepEqual(Object.keys(pricing.PROMO_PRICES_CENTS), []);
    for (const [key, cents] of Object.entries(regular)) assert.equal(pricing.currentCents(key, cents), cents, key);
    return;
  }
  for (const [key, cents] of Object.entries(pricing.PROMO_PRICES_CENTS)) {
    assert.ok(Object.hasOwn(regular, key), `${key} has a promo price but no regular price`);
    assert.ok(cents < regular[key], `${key} promo price is not lower than the regular price`);
  }
  for (const [key, cents] of Object.entries(regular)) assert.ok(pricing.currentCents(key, cents) <= cents, key);
});

test("landing copy keeps the free-experience promise and never publishes real phone numbers", () => {
  const read = (file) => fs.readFileSync(path.join(__dirname, "../", file), "utf8");
  // a promessa do anúncio não pode voltar a dizer que toda aula exige contratação
  assert.equal(read("components/launch/final-cta-section.tsx").includes("depende de uma contratação ativa"), false);
  assert.equal(read("components/launch/faq-section.tsx").includes("é necessário ter acesso comercial ativo"), false);
  assert.match(read("components/launch/launch-hero.tsx"), /Experimentar grátis/);
  // depoimentos: nenhum telefone completo no código e todas as imagens tratadas existem
  const testimonials = read("components/launch/testimonials-section.tsx");
  assert.equal(/\d{4,5}[-\s]?\d{4}/.test(testimonials), false);
  const sources = [...testimonials.matchAll(/src: "(\/testimonials\/[a-z0-9-]+\.webp)"/g)].map((m) => m[1]);
  assert.ok(sources.length >= 5);
  for (const src of sources) {
    assert.ok(fs.existsSync(path.join(__dirname, "../public", src)), `${src} não existe em public/`);
  }
});

test("every launch CTA carries a safe position label and no placeholder data ships", () => {
  const dir = path.join(__dirname, "../components/launch");
  const positions = [];
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".tsx"))) {
    const source = fs.readFileSync(path.join(dir, file), "utf8");
    for (const match of source.matchAll(/data-cta-position="([^"]+)"/g)) positions.push(match[1]);
    assert.equal(/\[N\]|\[%\]/.test(source), false, `${file} contém dado de exemplo não preenchido`);
  }
  for (const label of ["menu", "hero", "laboratorios", "final"]) assert.ok(positions.includes(label), `falta posição ${label}`);
  for (const position of positions) assert.match(position, /^[a-z0-9][a-z0-9_-]{0,39}$/);
});

test("Meta click ids are kept only in Meta's formats and travel to the app with the UTMs", () => {
  const now = 1_790_000_000;
  const nowMs = now * 1000;
  const fromUrl = tracking.readMetaClickIds("", "?fbclid=IwAR0abcDEF_123-xyz", nowMs);
  assert.equal(fromUrl.fbc, `fb.1.${nowMs}.IwAR0abcDEF_123-xyz`);
  assert.equal(fromUrl.fbp, undefined);

  const fromCookies = tracking.readMetaClickIds(
    "_fbc=fb.1.1789999999000.IwARcookie123; _fbp=fb.1.1789999999000.123456789",
    "?fbclid=IwAR0ignoredWhenCookieExists",
    nowMs,
  );
  assert.deepEqual({ ...fromCookies }, { fbc: "fb.1.1789999999000.IwARcookie123", fbp: "fb.1.1789999999000.123456789" });
  assert.equal(tracking.readMetaClickIds("_fbp=<script>; _fbc=evil", "?fbclid=a b", nowMs), undefined);

  const store = storage();
  const attribution = tracking.captureAttribution(store, "?utm_source=meta&utm_campaign=lancamento", now, fromCookies);
  const href = new URL(tracking.authHref("https://app.cloudstudy.com.br/comecar", attribution, now));
  assert.equal(href.searchParams.get("fbc"), "fb.1.1789999999000.IwARcookie123");
  assert.equal(href.searchParams.get("fbp"), "fb.1.1789999999000.123456789");
  assert.equal(href.searchParams.get("utm_source"), "meta");
  assert.equal(href.searchParams.get("fbclid"), null);

  // A later visit without UTMs refreshes the click ids but keeps the campaign and its clock.
  const later = tracking.captureAttribution(store, "", now + 60, { fbp: "fb.1.1790000000000.987654321" });
  assert.equal(later.capturedAt, now);
  assert.equal(later.utms.utm_campaign, "lancamento");
  assert.equal(later.meta.fbp, "fb.1.1790000000000.987654321");
  assert.equal(later.meta.fbc, "fb.1.1789999999000.IwARcookie123");
});

test("the Pixel uses Meta's base code after consent, with one PageView and no image beacons", () => {
  const source = fs.readFileSync(path.join(__dirname, "../components/landing-tracking.tsx"), "utf8");
  assert.ok(source.includes("https://connect.facebook.net/en_US/fbevents.js"));
  assert.ok(source.includes('fbq("init", PIXEL_ID)'));
  assert.ok(source.includes('loadPixel()("track", "PageView")'));
  assert.ok(source.includes('loadPixel()("trackCustom", "LandingCTA"'));
  assert.ok(source.includes("cta_position: position"));
  assert.ok(source.includes("if (pageViewSent) return;"));
  assert.ok(source.includes('window.fbq?.("consent", "revoke")'));
  assert.equal(source.includes("facebook.com/tr"), false);
  assert.equal(source.includes("new Image("), false);
  // The script is only created inside loadPixel, which runs from consent-gated paths.
  assert.ok(source.indexOf('choice === "accepted" && pathname === "/"') > 0);
});

test("the same ad click keeps its first fbc timestamp across page loads", () => {
  const store = storage();
  const first = tracking.captureAttribution(store, "?utm_source=meta", 1_790_000_000, { fbc: "fb.1.1790000000000.IwARsame12345" });
  const again = tracking.captureAttribution(store, "?utm_source=meta", 1_790_000_100, { fbc: "fb.1.1790000100000.IwARsame12345" });
  assert.equal(again.meta.fbc, first.meta.fbc);
  const otherClick = tracking.captureAttribution(store, "", 1_790_000_200, { fbc: "fb.1.1790000200000.IwARother1234" });
  assert.equal(otherClick.meta.fbc, "fb.1.1790000200000.IwARother1234");
});

test("o aviso conta exibido, aceito e recusado sem identificar o visitante", () => {
  const route = fs.readFileSync(path.join(__dirname, "..", "app", "api", "consent-metric", "route.ts"), "utf8");
  const component = fs.readFileSync(path.join(__dirname, "..", "components", "landing-tracking.tsx"), "utf8");

  assert.match(route, /CONSENT_METRICS\.includes/);
  assert.doesNotMatch(route, /headers\.get|cookies\(|\bip\b.*request/);
  assert.match(component, /if \(stored === null\) sendConsentMetric\("shown"\)/);
  assert.match(component, /if \(choice === null\) sendConsentMetric\(next\)/);
});

test("support page shows a real contact without the intro in the way", () => {
  // App Review opens this URL directly, so it must reach the contact, not the animated intro.
  const read = (file) => fs.readFileSync(path.join(__dirname, "../", file), "utf8");
  assert.match(read("app/suporte/page.tsx"), /LEGAL_OPERATOR\.supportEmail/);
  assert.match(read("components/IntroGate.tsx"), /"\/suporte"/);
  assert.match(read("components/launch/launch-footer.tsx"), /href: "\/suporte"/);
});

test("a demonstração de laboratórios reproduz os resultados dos labs reais", () => {
  const demo = loadModule("lib/labs-demo.ts");
  // Mesmos números do lab "Segure a Black Friday da Pipoca Store" (SAA-C03) no System_Dashboard,
  // conferidos no motor do backend em 15/11/2026 para as 8 combinações.
  // [servidor, réplica, cache] -> custo, metas [pico, queda de zona, orçamento] e erro por momento.
  const expected = [
    [[0, 0, 0], 485, [0, 0, 1], [0, 31, 100, 0]],
    [[0, 0, 1], 555, [0, 0, 1], [0, 31, 100, 0]],
    [[0, 1, 0], 695, [0, 0, 1], [0, 31, 100, 0]],
    [[0, 1, 1], 765, [0, 0, 1], [0, 31, 100, 0]],
    [[1, 0, 0], 625, [1, 0, 1], [0, 0, 100, 0]],
    [[1, 0, 1], 695, [1, 0, 1], [0, 0, 100, 0]],
    [[1, 1, 0], 835, [1, 1, 1], [0, 0, 0, 0]],
    [[1, 1, 1], 905, [1, 1, 0], [0, 0, 0, 0]],
  ];
  for (const [[server, replica, cache], cost, goals, errors] of expected) {
    const state = { server: Boolean(server), replica: Boolean(replica), cache: Boolean(cache) };
    assert.equal(demo.boardDemoCost(state), cost);
    assert.deepEqual([...demo.boardDemoGoals(state)].map((goal) => Number(goal.passed)), goals);
    assert.deepEqual([...demo.nightErrors(state)], errors);
  }
  assert.deepEqual([...demo.NIGHT].map((moment) => moment.demand), [2000, 12400, 8000, 3000]);
  // O Nimbo não adianta resultado antes de rodar a noite.
  const solved = { server: true, replica: true, cache: false };
  assert.equal(demo.boardView(solved, null).mood, "idle");
  assert.equal(demo.boardView(solved, "done").mood, "happy");
  assert.equal(demo.boardView(demo.BOARD_DEMO_INITIAL, 2).mood, "alarm");
  // O filme termina na noite resolvida, por R$ 835.
  const last = demo.filmView(demo.FILM_SCENES - 1);
  assert.equal(last.cost, 835);
  assert.equal(last.mood, "happy");
  assert.equal(demo.filmScene(0), 0);
  assert.equal(demo.filmScene(1), demo.FILM_SCENES - 1);
});

test("a seção de laboratórios diz que é simulação e só cita as certificações que têm lab", () => {
  const section = fs.readFileSync(path.join(__dirname, "../components/launch/labs-section.tsx"), "utf8");
  assert.match(section, /Ambiente simulado próprio da CloudStudy: não é o console da AWS/);
  assert.match(section, /Cloud Practitioner \(CLF-C02\)/);
  assert.match(section, /Solutions Architect \(SAA-C03\)/);
  assert.match(section, /data-cta-position="laboratorios"/);
  // nada de prometer aprovação nem laboratório em todas as certificações
  assert.equal(/todas as certificações|aprovação garantida|garantia de aprovação/i.test(section), false);
  const page = fs.readFileSync(path.join(__dirname, "../app/page.tsx"), "utf8");
  assert.match(page, /<LabsSection \/>/);
});

test("o aviso de outras clouds conta o interesse sem identificar o visitante", () => {
  const route = fs.readFileSync(path.join(__dirname, "..", "app", "api", "cloud-interest", "route.ts"), "utf8");
  const section = fs.readFileSync(path.join(__dirname, "..", "components", "launch", "coming-clouds-section.tsx"), "utf8");

  assert.deepEqual([...tracking.CLOUD_INTERESTS], ["azure", "google-cloud"]);
  assert.match(route, /CLOUD_INTERESTS\.includes/);
  assert.doesNotMatch(route, /headers\.get|cookies\(|\bip\b.*request/);
  // Sem e-mail nem formulário: só o toque é contado, e o Pixel só depois do aceite.
  assert.doesNotMatch(section, /<input|<form|type="email"/);
  assert.match(section, /readMarketingConsent\(document\.cookie\) === "accepted"/);
  // Sem data prometida, sem arte dos provedores e sem a frase de vínculo vetada.
  assert.doesNotMatch(section, /20\d\d|janeiro|fevereiro|março|semana que vem|next\/image|<img/i);
  assert.doesNotMatch(section, /independente|oficial|parceir|afiliad/i);
});
