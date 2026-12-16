import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_SETTINGS, decodeSettings, isStoredImage } from "../src/client/settings.ts";
import { BrandStore } from "../src/client/store.ts";
import { rewriteLoadingHtml } from "../src/index.ts";

test("untrusted saved settings cannot introduce URLs, control characters, or unsupported schemas", () => {
  assert.equal(decodeSettings({ ...DEFAULT_SETTINGS, version: 2 }), null);
  assert.equal(decodeSettings({ ...DEFAULT_SETTINGS, name: "bad\nname" }), null);
  assert.equal(decodeSettings({ ...DEFAULT_SETTINGS, logo: "https://example.com/logo.png" }), null);
  assert.equal(isStoredImage("data:image/svg+xml;base64,PHN2Zz4="), false);
  assert.equal(isStoredImage("data:image/png;base64,YWJjZA=="), false);
  assert.equal(
    decodeSettings({ ...DEFAULT_SETTINGS, name: " 大肥鱼 ", badge: "" })?.name,
    "大肥鱼",
  );
});

test("a storage failure retains the prior active settings and emits no change", () => {
  const store = new BrandStore({
    getItem: () => null,
    setItem: () => {
      throw new Error("quota");
    },
  });
  let changes = 0;
  store.subscribe(() => changes++);
  const previous = store.getSnapshot();
  assert.throws(() => store.commit({ ...DEFAULT_SETTINGS, name: "DFY" }), /quota/);
  assert.equal(store.getSnapshot(), previous);
  assert.equal(changes, 0);
});

test("commit, valid external writes, corrupt writes, and storage clear behave consistently", () => {
  let stored = "";
  const store = new BrandStore({
    getItem: () => null,
    setItem: (_key, value) => {
      stored = value;
    },
  });
  store.commit({ ...DEFAULT_SETTINGS, name: "DFY" });
  assert.equal(JSON.parse(stored).name, "DFY");
  store.acceptExternal("not-json");
  assert.equal(store.getSnapshot().name, "DFY");
  store.acceptExternal(JSON.stringify({ ...DEFAULT_SETTINGS, name: "DSH" }));
  assert.equal(store.getSnapshot().name, "DSH");
  store.acceptExternal(null);
  assert.deepEqual(store.getSnapshot(), DEFAULT_SETTINGS);
});

test("malformed startup storage and unavailable storage do not break initialization", () => {
  const store = new BrandStore({ getItem: () => "{bad", setItem: () => {} });
  assert.deepEqual(store.getSnapshot(), DEFAULT_SETTINGS);
  assert.throws(
    () => new BrandStore(null).commit({ ...DEFAULT_SETTINGS, name: "DFY" }),
    /storage-unavailable/,
  );
});

test("older saved settings retain title choice and migrate image mode and logo controls", () => {
  const old = {
    version: 1,
    name: "DFY",
    badge: null,
    logo: null,
    wordmark: null,
    customizeTitle: false,
  };
  const migrated = decodeSettings(old);
  assert.equal(migrated?.customizeTitle, false);
  assert.equal(migrated?.nameMode, "text");
  assert.equal(migrated?.logoSize, 24);
  assert.equal(migrated?.logoRadius, 6);
  assert.equal(DEFAULT_SETTINGS.customizeTitle, true);
  assert.equal(decodeSettings({ ...DEFAULT_SETTINGS, logoSize: 999 }), null);
  assert.equal(decodeSettings({ ...DEFAULT_SETTINGS, logoRadius: -1 }), null);
  assert.equal(decodeSettings({ ...DEFAULT_SETTINGS, nameMode: "unknown" }), null);
  assert.equal(migrated?.loadingText, null);
});

test("loadingText and hidePreviewNotice validate and decode properly", () => {
  assert.equal(
    decodeSettings({ ...DEFAULT_SETTINGS, loadingText: " 正在启动… " })?.loadingText,
    "正在启动…",
  );
  assert.equal(decodeSettings({ ...DEFAULT_SETTINGS, loadingText: "" })?.loadingText, "");
  assert.equal(decodeSettings({ ...DEFAULT_SETTINGS, loadingText: "bad\nline" }), null);
  assert.equal(decodeSettings({ ...DEFAULT_SETTINGS, loadingText: "a".repeat(65) }), null);
  assert.equal(
    decodeSettings({ ...DEFAULT_SETTINGS, hidePreviewNotice: true })?.hidePreviewNotice,
    true,
  );
  assert.equal(
    decodeSettings({ ...DEFAULT_SETTINGS, hidePreviewNotice: "yes" as unknown as boolean }),
    null,
  );
});

test("rewriteLoadingHtml injects boot script before </head>, escapes <, and skips when defaults active", () => {
  const html =
    '<!doctype html><html><head><title>DeepSeek Harness</title></head><body><div id="root"></div></body></html>';
  assert.equal(rewriteLoadingHtml(html, null, false), html);
  const custom = rewriteLoadingHtml(html, "My </script> Brand", true);
  assert.ok(custom.includes("<script data-dsh-brand-boot>"));
  assert.ok(custom.includes("My \\u003c/script> Brand"));
  assert.ok(custom.includes('"hidePreviewNotice":true'));
  assert.ok(custom.indexOf("<script data-dsh-brand-boot>") < custom.indexOf("</head>"));
});
