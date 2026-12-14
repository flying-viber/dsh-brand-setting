window.__ModuleLoader__.load({ id: 'dsh-brand-setting', factory: (require) => { var module = { exports: {} }; var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/Brand.tsx
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
var import_jsx_runtime = require("react/jsx-runtime");
function LogoImage({ settings, size }) {
  const edge = size * settings.logoSize / 24;
  return settings.logo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "img",
    {
      className: "dbs-mark",
      src: settings.logo,
      width: edge,
      height: edge,
      style: {
        width: edge,
        height: edge,
        borderRadius: size * settings.logoRadius / 24,
        // Uploaded images need clipping for rounded corners in Electron.
        overflow: "hidden"
      },
      alt: settings.name ?? "Logo",
      draggable: false
    }
  ) : null;
}
function BrandMark({ size, useSettings }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoImage, { settings: useSettings((settings) => settings), size });
}
function OfficialArtwork({ part }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dbs-official-${part}`, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.BrandWordmark, { includeMark: false }) });
}
function BrandLabel({ settings }) {
  const name = settings.name ?? "DeepSeek";
  const badge = settings.badge ?? "HARNESS";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dbs-name", children: [
    settings.nameMode === "image" && settings.wordmark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", { className: "dbs-wordmark", src: settings.wordmark, alt: name, draggable: false }) : settings.name === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfficialArtwork, { part: "name" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dbs-name-text", children: name }),
    badge && (badge === "HARNESS" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfficialArtwork, { part: "badge" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dbs-badge", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dbs-badge-text", children: badge }) }))
  ] });
}
function BrandName({ useSettings }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLabel, { settings: useSettings((settings) => settings) });
}

// src/client/BrandingPanel.tsx
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");
var import_react = require("react");

// src/client/settings.ts
var STORAGE_KEY = "dsh-brand-setting/settings/v1";
var MAX_IMAGE_BYTES = 256 * 1024;
var MAX_IMAGE_EDGE = 512;
var DEFAULT_SETTINGS = Object.freeze({
  version: 1,
  name: null,
  badge: null,
  heroTitle: null,
  heroBadge: null,
  logo: null,
  wordmark: null,
  customizeTitle: true,
  nameMode: "text",
  logoSize: 24,
  logoRadius: 6
});
function isStoredImage(value) {
  if (typeof value !== "string" || value.length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4 + 22) {
    return false;
  }
  if (!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return false;
  try {
    const encoded = value.slice(22);
    if (encoded.length % 4 !== 0) return false;
    const header = atob(encoded.slice(0, 44));
    if (header.length < 24 || header.slice(0, 8) !== "\x89PNG\r\n\n") return false;
    if (header.slice(12, 16) !== "IHDR") return false;
    const dimension = (offset) => header.charCodeAt(offset) * 16777216 + header.charCodeAt(offset + 1) * 65536 + header.charCodeAt(offset + 2) * 256 + header.charCodeAt(offset + 3);
    const width = dimension(16);
    const height = dimension(20);
    return width > 0 && height > 0 && width <= MAX_IMAGE_EDGE && height <= MAX_IMAGE_EDGE;
  } catch {
    return false;
  }
}
function decodeSettings(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  const source = value;
  if (source.version !== 1 || typeof source.customizeTitle !== "boolean") return null;
  const nameMode = source.nameMode ?? (source.wordmark ? "image" : "text");
  const logoSize = source.logoSize ?? 24;
  const logoRadius = source.logoRadius ?? 6;
  if (nameMode !== "text" && nameMode !== "image") return null;
  if (typeof logoSize !== "number" || !Number.isInteger(logoSize) || logoSize < 18 || logoSize > 24)
    return null;
  if (typeof logoRadius !== "number" || !Number.isInteger(logoRadius) || logoRadius < 0 || logoRadius > 12)
    return null;
  const text = (v, limit, allowEmpty) => v === null || typeof v === "string" && v.length <= limit && (allowEmpty || v.trim().length > 0) && !Array.from(v).some(
    (character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127
  );
  const heroTitle = source.heroTitle ?? null;
  const heroBadge = source.heroBadge ?? null;
  if (!text(source.name, 64, false) || !text(source.badge, 24, true) || !text(heroTitle, 64, false) || !text(heroBadge, 24, true))
    return null;
  if (source.logo !== null && !isStoredImage(source.logo)) return null;
  if (source.wordmark !== null && !isStoredImage(source.wordmark)) return null;
  return {
    version: 1,
    name: typeof source.name === "string" ? source.name.trim() : null,
    badge: typeof source.badge === "string" ? source.badge.trim() : null,
    heroTitle: typeof heroTitle === "string" ? heroTitle.trim() : null,
    heroBadge: typeof heroBadge === "string" ? heroBadge.trim() : null,
    logo: source.logo,
    wordmark: source.wordmark,
    customizeTitle: source.customizeTitle,
    nameMode,
    logoSize,
    logoRadius
  };
}
function equalSettings(a, b) {
  return a.name === b.name && a.badge === b.badge && a.heroTitle === b.heroTitle && a.heroBadge === b.heroBadge && a.logo === b.logo && a.wordmark === b.wordmark && a.nameMode === b.nameMode && a.logoSize === b.logoSize && a.logoRadius === b.logoRadius && a.customizeTitle === b.customizeTitle;
}
function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// src/client/images.ts
var MAX_FILE_BYTES = 5 * 1024 * 1024;
var MAX_PIXELS = 16e6;
function validateRaster(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (offset) => String.fromCharCode(...bytes.slice(offset, offset + 4));
  if (bytes.length >= 24 && bytes[0] === 137 && tag(1) === "PNG\r" && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) {
    for (let offset = 8; offset + 12 <= bytes.length; ) {
      const size = view.getUint32(offset);
      if (offset + size + 12 > bytes.length) throw new Error("image-invalid");
      if (tag(offset + 4) === "acTL") throw new Error("image-format");
      offset += size + 12;
    }
    return;
  }
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return;
  if (bytes.length >= 12 && tag(0) === "RIFF" && tag(8) === "WEBP") {
    for (let offset = 12; offset + 8 <= bytes.length; ) {
      const size = view.getUint32(offset + 4, true);
      if (offset + size + 8 > bytes.length) throw new Error("image-invalid");
      if (tag(offset) === "ANIM" || tag(offset) === "ANMF") throw new Error("image-format");
      offset += 8 + size + size % 2;
    }
    return;
  }
  throw new Error("image-format");
}
async function normalizeImage(file) {
  if (!file.size || file.size > MAX_FILE_BYTES) throw new Error("image-size");
  validateRaster(new Uint8Array(await file.arrayBuffer()));
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > MAX_PIXELS) {
      throw new Error("image-dimensions");
    }
    const canvas = document.createElement("canvas");
    try {
      const context = canvas.getContext("2d");
      if (!context) throw new Error("image-invalid");
      for (let edge = MAX_IMAGE_EDGE; edge >= 128; edge = Math.floor(edge * 0.75)) {
        const scale = Math.min(1, edge / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const result = canvas.toDataURL("image/png");
        if (result.length <= Math.ceil(MAX_IMAGE_BYTES / 3) * 4 + 22 && isStoredImage(result))
          return result;
      }
      throw new Error("image-size");
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("image-")) throw error;
    throw new Error("image-invalid");
  } finally {
    image.src = "";
    URL.revokeObjectURL(url);
  }
}

// src/client/BrandingPanel.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function BrandingPanel({ useSettings, save, t }) {
  const saved = useSettings((settings) => settings);
  const [draft, setDraft] = (0, import_react.useState)(saved);
  const [error, setError] = (0, import_react.useState)(null);
  const [message, setMessage] = (0, import_react.useState)(false);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const base = (0, import_react.useRef)(saved);
  const generation = (0, import_react.useRef)(0);
  const id = (0, import_react.useId)();
  const logoInput = (0, import_react.useRef)(null);
  const wordmarkInput = (0, import_react.useRef)(null);
  const dirty = !equalSettings(draft, saved);
  const conflict = saved !== base.current;
  (0, import_react.useEffect)(
    () => () => {
      generation.current++;
    },
    []
  );
  const edit = (patch) => {
    setDraft((current) => ({ ...current, ...patch }));
    setError(null);
    setMessage(false);
  };
  const cancel = () => {
    generation.current++;
    base.current = saved;
    setDraft(saved);
    setBusy(false);
    setError(null);
    setMessage(false);
  };
  const choose = async (file, key) => {
    const ticket = ++generation.current;
    setBusy(true);
    setError(null);
    try {
      const image = await normalizeImage(file);
      if (ticket === generation.current) edit({ [key]: image });
    } catch (reason) {
      if (ticket === generation.current) {
        const code = reason instanceof Error ? reason.message : "image-invalid";
        setError(Object.hasOwn(imageErrors, code) ? code : "image-invalid");
      }
    } finally {
      if (ticket === generation.current) setBusy(false);
    }
  };
  const apply2 = () => {
    try {
      const next = save(draft);
      base.current = next;
      setDraft(next);
      setError(null);
      setMessage(true);
    } catch {
      setError("storageError");
      setMessage(false);
    }
  };
  const imageControl = (key) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dbs-upload", children: [
    draft[key] && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("img", { className: "dbs-image-preview", src: draft[key], alt: t(key) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "input",
      {
        ref: key === "logo" ? logoInput : wordmarkInput,
        hidden: true,
        type: "file",
        accept: "image/png,image/jpeg,image/webp",
        disabled: busy,
        onChange: (event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void choose(file, key);
        }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      import_dsh_client_ui_primitives2.Button,
      {
        type: "button",
        variant: "outline",
        size: "sm",
        disabled: busy,
        onClick: () => (key === "logo" ? logoInput : wordmarkInput).current?.click(),
        children: t("choose")
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      import_dsh_client_ui_primitives2.Button,
      {
        type: "button",
        size: "sm",
        disabled: busy || draft[key] === null,
        onClick: () => edit({ [key]: null }),
        children: t("reset")
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "dbs-muted", children: t("imageHint") })
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "dbs-panel", "aria-labelledby": `${id}-heading`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { id: `${id}-heading`, children: t("nav") }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "dbs-group", "aria-labelledby": `${id}-preview`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { id: `${id}-preview`, children: t("preview") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dbs-preview", children: [
        draft.logo ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LogoImage, { settings: draft, size: 24 }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.FishLogo, { size: 24 }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BrandLabel, { settings: draft })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "dbs-group", "aria-labelledby": `${id}-logo`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { id: `${id}-logo`, children: t("logo") }),
      imageControl("logo"),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dbs-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "dbs-field", htmlFor: `${id}-logo-size`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            t("logoSize"),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("output", { children: [
              draft.logoSize,
              " px"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "input",
            {
              id: `${id}-logo-size`,
              type: "range",
              min: 18,
              max: 24,
              step: 1,
              disabled: !draft.logo,
              value: draft.logoSize,
              onChange: (event) => edit({ logoSize: Number(event.currentTarget.value) })
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "dbs-field", htmlFor: `${id}-logo-radius`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            t("logoRadius"),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("output", { children: [
              draft.logoRadius,
              " px"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "input",
            {
              id: `${id}-logo-radius`,
              type: "range",
              min: 0,
              max: 12,
              step: 1,
              disabled: !draft.logo,
              value: draft.logoRadius,
              onChange: (event) => edit({ logoRadius: Number(event.currentTarget.value) })
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "dbs-group", "aria-labelledby": `${id}-label`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { id: `${id}-label`, children: t("brandLabel") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        import_dsh_client_ui_primitives2.SegmentedTabs,
        {
          label: t("nameMode"),
          value: draft.nameMode,
          onChange: (nameMode) => edit({ nameMode }),
          items: [
            {
              value: "text",
              label: t("textMode"),
              id: `${id}-text-tab`,
              panelId: `${id}-text-panel`
            },
            {
              value: "image",
              label: t("imageMode"),
              id: `${id}-image-tab`,
              panelId: `${id}-image-panel`
            }
          ]
        }
      ),
      draft.nameMode === "text" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { role: "tabpanel", id: `${id}-text-panel`, "aria-labelledby": `${id}-text-tab`, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "dbs-field", htmlFor: `${id}-name`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("name") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          import_dsh_client_ui_primitives2.Input,
          {
            id: `${id}-name`,
            maxLength: 64,
            value: draft.name ?? "",
            placeholder: "DeepSeek",
            onChange: (event) => edit({
              name: event.currentTarget.value.trim() ? event.currentTarget.value : null
            })
          }
        )
      ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { role: "tabpanel", id: `${id}-image-panel`, "aria-labelledby": `${id}-image-tab`, children: imageControl("wordmark") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dbs-field", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { htmlFor: `${id}-badge`, children: t("badge") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dbs-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            import_dsh_client_ui_primitives2.Input,
            {
              id: `${id}-badge`,
              maxLength: 24,
              value: draft.badge ?? "HARNESS",
              onChange: (event) => edit({ badge: event.currentTarget.value })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            import_dsh_client_ui_primitives2.Button,
            {
              type: "button",
              size: "sm",
              disabled: draft.badge === null,
              onClick: () => edit({ badge: null }),
              children: t("reset")
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "dbs-muted", children: t("badgeHint") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "dbs-group", "aria-labelledby": `${id}-hero`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { id: `${id}-hero`, children: t("heroSection") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "dbs-field", htmlFor: `${id}-hero-title`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("heroTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          import_dsh_client_ui_primitives2.Input,
          {
            id: `${id}-hero-title`,
            maxLength: 64,
            value: draft.heroTitle ?? "",
            placeholder: t("heroTitlePlaceholder"),
            onChange: (event) => edit({
              heroTitle: event.currentTarget.value.trim() ? event.currentTarget.value : null
            })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "dbs-muted", children: t("heroTitleHint") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dbs-field", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { htmlFor: `${id}-hero-badge`, children: t("heroBadge") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dbs-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            import_dsh_client_ui_primitives2.Input,
            {
              id: `${id}-hero-badge`,
              maxLength: 24,
              value: draft.heroBadge ?? t("heroBadgePlaceholder"),
              onChange: (event) => edit({ heroBadge: event.currentTarget.value })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            import_dsh_client_ui_primitives2.Button,
            {
              type: "button",
              size: "sm",
              disabled: draft.heroBadge === null,
              onClick: () => edit({ heroBadge: null }),
              children: t("reset")
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "dbs-muted", children: t("heroBadgeHint") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "dbs-group", "aria-labelledby": `${id}-title`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { id: `${id}-title`, children: t("pageTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        import_dsh_client_ui_primitives2.Checkbox,
        {
          checked: draft.customizeTitle,
          onChange: (customizeTitle) => edit({ customizeTitle }),
          label: t("title")
        }
      )
    ] }),
    busy && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "status", children: t("processing") }),
    conflict && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "alert", children: t("conflict") }),
    error && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "alert", children: t(error) }),
    message && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "status", children: t("saved") }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dbs-actions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        import_dsh_client_ui_primitives2.Button,
        {
          variant: "primary",
          type: "button",
          disabled: !dirty || busy || conflict,
          onClick: apply2,
          children: t("apply")
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { type: "button", onClick: cancel, children: t("cancel") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Button, { type: "button", disabled: busy, onClick: () => edit({ ...DEFAULT_SETTINGS }), children: t("resetAll") })
    ] })
  ] });
}
var imageErrors = {
  "image-format": true,
  "image-size": true,
  "image-dimensions": true,
  "image-invalid": true
};

// src/client/hero.ts
var TITLE_GROUP_SELECTOR = '[class*="titleGroup"]';
var PREVIEW_BADGE_SELECTOR = '[class*="previewBadge"]';
function findHeroElements() {
  const groups = document.querySelectorAll(TITLE_GROUP_SELECTOR);
  const results = [];
  for (const group of groups) {
    const badge = group.querySelector(PREVIEW_BADGE_SELECTOR);
    if (!badge) continue;
    let headline = null;
    for (const child of group.children) {
      if (child instanceof HTMLElement && child !== badge) {
        headline = child;
        break;
      }
    }
    results.push({ headline, badge });
  }
  return results;
}
function installHero(store) {
  const originalText = /* @__PURE__ */ new WeakMap();
  const modified = /* @__PURE__ */ new Set();
  let observer = null;
  let scheduled = false;
  const restoreElement = (el) => {
    if (!modified.has(el)) return;
    const orig = originalText.get(el);
    if (orig !== void 0 && el.textContent !== orig) {
      el.textContent = orig;
    }
    el.style.removeProperty("display");
    modified.delete(el);
  };
  const restoreAll = () => {
    for (const el of Array.from(modified)) {
      restoreElement(el);
    }
  };
  const apply2 = () => {
    const { heroTitle, heroBadge } = store.getSnapshot();
    const heroes = findHeroElements();
    for (const { headline, badge } of heroes) {
      if (headline) {
        if (heroTitle !== null) {
          if (!originalText.has(headline)) {
            originalText.set(headline, headline.textContent ?? "");
          }
          if (headline.textContent !== heroTitle) {
            headline.textContent = heroTitle;
          }
          modified.add(headline);
        } else {
          restoreElement(headline);
        }
      }
      if (badge) {
        if (heroBadge !== null) {
          if (!originalText.has(badge)) {
            originalText.set(badge, badge.textContent ?? "");
          }
          if (heroBadge === "") {
            badge.style.display = "none";
          } else {
            badge.style.removeProperty("display");
            if (badge.textContent !== heroBadge) {
              badge.textContent = heroBadge;
            }
          }
          modified.add(badge);
        } else {
          restoreElement(badge);
        }
      }
    }
  };
  const scheduleApply = () => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      apply2();
    });
  };
  const synchronize = () => {
    const { heroTitle, heroBadge } = store.getSnapshot();
    const active = heroTitle !== null || heroBadge !== null;
    if (!active) {
      observer?.disconnect();
      observer = null;
      restoreAll();
      return;
    }
    if (!observer && document.body) {
      observer = new MutationObserver(scheduleApply);
      observer.observe(document.body, { childList: true, subtree: true });
    }
    apply2();
  };
  const unsubscribe = store.subscribe(synchronize);
  synchronize();
  return () => {
    unsubscribe();
    observer?.disconnect();
    restoreAll();
  };
}

// src/client/locales.ts
var NS = "dsh.brand-studio";
var en = {
  nav: "Branding",
  heading: "Branding",
  pageTitle: "Page title",
  intro: "Personalize the brand inside this app. Your choices stay on this device and address.",
  brandLabel: "Brand label",
  nameMode: "Display as",
  textMode: "Text",
  imageMode: "Image",
  wordmarkHint: "Replaces the brand text, not the logo. Text is kept for switching back and page titles.",
  logoSize: "Sidebar logo size",
  logoRadius: "Logo corner radius",
  logoHint: "The same logo appears in new chats, scaled to fit that area. Size and rounding are based on the sidebar logo.",
  name: "Brand name",
  nameHint: "Leave empty to use the official name.",
  badge: "Badge text",
  badgeHint: "Leave empty to hide.",
  heroSection: "Session welcome",
  heroTitle: "Session title",
  heroTitlePlaceholder: "Into the Unknown",
  heroTitleHint: "Leave empty to use the official title.",
  heroBadge: "Session badge",
  heroBadgePlaceholder: "Preview",
  heroBadgeHint: "Leave empty to hide.",
  logo: "Logo",
  wordmark: "Brand text image",
  imageHint: "PNG / JPEG / static WebP \xB7 up to 5 MB",
  choose: "Choose image",
  reset: "Reset",
  resetAll: "Reset all",
  title: "Use brand name (keep session name)",
  titleHint: "Keeps the current session name. Desktop window titles follow where supported.",
  preview: "Preview",
  official: "Official branding",
  apply: "Apply",
  cancel: "Cancel",
  saved: "Branding saved.",
  processing: "Preparing image\u2026",
  storageError: "Could not save. Browser storage may be unavailable or full. Your previous branding is unchanged.",
  conflict: "Branding changed in another tab. Cancel to load the latest settings before editing again.",
  "image-format": "Choose a PNG, JPEG or non-animated WebP image. SVG and animated images are not supported.",
  "image-size": "The image is too large. Choose a file up to 5 MB.",
  "image-dimensions": "The image exceeds 16 megapixels. Choose a smaller image.",
  "image-invalid": "This image could not be read. Try a different file."
};
var zh = {
  nav: "\u54C1\u724C",
  heading: "\u54C1\u724C",
  pageTitle: "\u9875\u9762\u6807\u9898",
  intro: "\u81EA\u5B9A\u4E49\u5E94\u7528\u5185\u7684\u54C1\u724C\u5C55\u793A\u3002\u8BBE\u7F6E\u4EC5\u4FDD\u5B58\u5728\u5F53\u524D\u8BBE\u5907\u548C\u8BBF\u95EE\u5730\u5740\u4E2D\u3002",
  brandLabel: "\u54C1\u724C\u6587\u5B57\u533A\u57DF",
  nameMode: "\u663E\u793A\u65B9\u5F0F",
  textMode: "\u6587\u5B57",
  imageMode: "\u56FE\u7247",
  wordmarkHint: "\u66FF\u6362\u54C1\u724C\u6587\u5B57\uFF0C\u4E0D\u662F logo\u3002\u539F\u6587\u5B57\u4FDD\u7559\uFF0C\u4FBF\u4E8E\u5207\u56DE\u6587\u5B57\u6A21\u5F0F\u548C\u8BBE\u7F6E\u9875\u9762\u6807\u9898\u3002",
  logoSize: "\u4FA7\u8FB9\u680F logo \u5927\u5C0F",
  logoRadius: "Logo \u5706\u89D2",
  logoHint: "\u540C\u4E00\u5F20 logo \u4E5F\u4F1A\u663E\u793A\u5728\u65B0\u4F1A\u8BDD\u4E2D\uFF0C\u5E76\u6309\u8BE5\u533A\u57DF\u7F29\u653E\u3002\u5927\u5C0F\u548C\u5706\u89D2\u4EE5\u4FA7\u8FB9\u680F logo \u4E3A\u57FA\u51C6\u3002",
  name: "\u54C1\u724C\u540D\u79F0",
  nameHint: "\u7559\u7A7A\u4F7F\u7528\u5B98\u65B9\u540D\u79F0\u3002",
  badge: "\u5FBD\u7AE0\u6587\u5B57",
  badgeHint: "\u7559\u7A7A\u9690\u85CF\u5FBD\u7AE0\u3002",
  heroSection: "\u4F1A\u8BDD\u6846\u5C55\u793A",
  heroTitle: "\u4F1A\u8BDD\u6846\u6807\u9898",
  heroTitlePlaceholder: "\u63A2\u7D22\u672A\u81F3\u4E4B\u5883",
  heroTitleHint: "\u7559\u7A7A\u4F7F\u7528\u5B98\u65B9\u6807\u9898\u3002",
  heroBadge: "\u4F1A\u8BDD\u6846\u5FBD\u6807",
  heroBadgePlaceholder: "\u9884\u89C8\u7248",
  heroBadgeHint: "\u7559\u7A7A\u9690\u85CF\u5FBD\u6807\u3002",
  logo: "Logo",
  wordmark: "\u54C1\u724C\u6587\u5B57\u56FE\u7247",
  imageHint: "PNG / JPEG / \u9759\u6001 WebP \xB7 \u4E0D\u8D85\u8FC7 5 MB",
  choose: "\u9009\u62E9\u56FE\u7247",
  reset: "\u91CD\u7F6E",
  resetAll: "\u5168\u90E8\u91CD\u7F6E",
  title: "\u4F7F\u7528\u54C1\u724C\u540D\u79F0\uFF08\u4FDD\u7559\u4F1A\u8BDD\u540D\u79F0\uFF09",
  titleHint: "\u4FDD\u7559\u5F53\u524D\u4F1A\u8BDD\u540D\u79F0\u3002\u684C\u9762\u5E94\u7528\u5141\u8BB8\u65F6\uFF0C\u7A97\u53E3\u6807\u9898\u4E5F\u4F1A\u8DDF\u968F\u3002",
  preview: "\u9884\u89C8",
  official: "\u5B98\u65B9\u54C1\u724C",
  apply: "\u5E94\u7528",
  cancel: "\u53D6\u6D88",
  saved: "\u54C1\u724C\u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u3002",
  processing: "\u6B63\u5728\u5904\u7406\u56FE\u7247\u2026",
  storageError: "\u65E0\u6CD5\u4FDD\u5B58\uFF0C\u6D4F\u89C8\u5668\u5B58\u50A8\u53EF\u80FD\u4E0D\u53EF\u7528\u6216\u5DF2\u6EE1\u3002\u539F\u6709\u54C1\u724C\u8BBE\u7F6E\u672A\u6539\u53D8\u3002",
  conflict: "\u5176\u4ED6\u6807\u7B7E\u9875\u4FEE\u6539\u4E86\u54C1\u724C\u8BBE\u7F6E\u3002\u8BF7\u5148\u53D6\u6D88\uFF0C\u8F7D\u5165\u6700\u65B0\u8BBE\u7F6E\u540E\u518D\u7F16\u8F91\u3002",
  "image-format": "\u8BF7\u9009\u62E9 PNG\u3001JPEG \u6216\u9759\u6001 WebP \u56FE\u7247\uFF0C\u4E0D\u652F\u6301 SVG \u548C\u52A8\u6001\u56FE\u3002",
  "image-size": "\u56FE\u7247\u8FC7\u5927\uFF0C\u8BF7\u9009\u62E9\u4E0D\u8D85\u8FC7 5 MB \u7684\u6587\u4EF6\u3002",
  "image-dimensions": "\u56FE\u7247\u8D85\u8FC7 1600 \u4E07\u50CF\u7D20\uFF0C\u8BF7\u4F7F\u7528\u66F4\u5C0F\u7684\u56FE\u7247\u3002",
  "image-invalid": "\u65E0\u6CD5\u8BFB\u53D6\u8FD9\u5F20\u56FE\u7247\uFF0C\u8BF7\u5C1D\u8BD5\u5176\u4ED6\u6587\u4EF6\u3002"
};

// src/client/store.ts
var SETTINGS_ENDPOINT = "/dsh-brand-setting/settings";
var BrandStore = class {
  snapshot = { ...DEFAULT_SETTINGS };
  listeners = /* @__PURE__ */ new Set();
  storage;
  constructor(storage) {
    this.storage = storage;
    try {
      const raw = storage?.getItem(STORAGE_KEY);
      if (raw) this.snapshot = decodeSettings(JSON.parse(raw)) ?? { ...DEFAULT_SETTINGS };
    } catch {
    }
  }
  getSnapshot = () => this.snapshot;
  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  commit(value) {
    const settings = decodeSettings(value);
    if (!settings) throw new Error("invalid-settings");
    if (!this.storage) throw new Error("storage-unavailable");
    this.storage.setItem(STORAGE_KEY, JSON.stringify(settings));
    this.publish(settings);
    this.persistToServer(settings);
    return this.snapshot;
  }
  hydrateFromServer() {
    if (typeof fetch !== "function") return () => {
    };
    let cancelled = false;
    void fetch(SETTINGS_ENDPOINT, { credentials: "same-origin", cache: "no-store" }).then((res) => res.ok ? res.json() : null).then((data) => {
      if (cancelled) return;
      const remote = decodeSettings(data);
      if (remote) {
        try {
          this.storage?.setItem(STORAGE_KEY, JSON.stringify(remote));
        } catch {
        }
        this.publish(remote);
      } else if (data === null && !equalSettings(this.snapshot, DEFAULT_SETTINGS)) {
        this.persistToServer(this.snapshot);
      }
    }).catch(() => {
    });
    return () => {
      cancelled = true;
    };
  }
  persistToServer(settings) {
    if (typeof fetch !== "function") return;
    void fetch(SETTINGS_ENDPOINT, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(settings)
    }).catch(() => {
    });
  }
  acceptExternal(raw) {
    if (raw === null) {
      this.publish({ ...DEFAULT_SETTINGS });
      return;
    }
    try {
      const settings = decodeSettings(JSON.parse(raw));
      if (settings) this.publish(settings);
    } catch {
    }
  }
  publish(value) {
    if (equalSettings(value, this.snapshot)) return;
    this.snapshot = value;
    for (const listener of this.listeners) listener();
  }
};

// src/client/styles.ts
var CSS = `
.dbs-mark { object-fit: contain; flex-shrink: 0; }
.dbs-name { display: inline-flex; align-items: center; gap: 8px; max-width: 100%; min-width: 0; height: 24px; overflow: hidden; }
.dbs-name-text { font-weight: 600; font-size: 16px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.dbs-wordmark { max-width: 135px; max-height: 24px; object-fit: contain; }
.dbs-official-name { position: relative; display: inline-block; width: 96px; height: 24px; flex-shrink: 0; overflow: hidden; }
.dbs-official-name svg, .dbs-official-badge svg { width: 156px; height: 24px; flex-shrink: 0; }
.dbs-official-name svg { position: absolute; left: 0; top: 0; max-width: none; }
.dbs-official-badge { position: relative; display: inline-block; width: 52px; height: 14px; border-radius: 3px; corner-shape: round; flex-shrink: 0; overflow: hidden; transform: translateY(.5px); }
.dbs-official-badge svg { position: absolute; left: -103.348px; top: -5.5px; max-width: none; }
.dbs-badge { display: inline-flex; align-items: center; height: 14px; box-sizing: border-box; padding: 0 3.5px; border-radius: 3px; corner-shape: round; font-family: var(--dsw-font-family, sans-serif); font-size: 10px; font-weight: 600; line-height: 14px; letter-spacing: 0; background: var(--dsw-alias-label-primary, #222); color: var(--dsw-alias-label-primary-inverted, #fff); white-space: nowrap; max-width: 100px; overflow: hidden; text-overflow: ellipsis; transform: translateY(.5px); }
.dbs-badge-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; transform: translateY(-.5px); }
.dbs-panel { color: var(--dsw-alias-label-primary); width: 100%; max-width: 640px; display: flex; flex-direction: column; gap: 24px; font-size: 13px; line-height: 20px; }
.dbs-panel h2, .dbs-panel h3, .dbs-panel p { margin: 0; }
.dbs-panel h2 { font-size: 18px; font-weight: 500; line-height: 26px; }
.dbs-panel h3 { font-size: 14px; font-weight: 500; }
.dbs-group { display: flex; flex-direction: column; gap: 12px; }
.dbs-group + .dbs-group { padding-top: 20px; border-top: .5px solid var(--dsw-alias-border-l3); }
.dbs-muted { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.dbs-preview { display: flex; align-items: center; gap: 8px; min-height: 32px; }
.dbs-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.dbs-row { display: flex; align-items: center; gap: 8px; }
.dbs-row > span { min-width: 0; flex: 1; }
.dbs-row > button { flex-shrink: 0; }
.dbs-upload { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.dbs-upload .dbs-muted { flex-basis: 100%; }
.dbs-image-preview { width: 40px; height: 40px; object-fit: contain; border-radius: var(--dsw-radius-sm); }
.dbs-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.dbs-field output { color: var(--dsw-alias-label-tertiary); margin-left: 6px; font-variant-numeric: tabular-nums; }
.dbs-field input[type=range] { width: 100%; margin: 0; accent-color: var(--dsw-alias-brand-primary); }
.dbs-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.dbs-panel [role=alert] { color: var(--dsw-alias-state-error-primary); }
@media (max-width: 440px) { .dbs-grid { grid-template-columns: 1fr; gap: 12px; } }
`;
function installStyles() {
  const tag = document.createElement("style");
  tag.dataset.plugin = "dsh-brand-setting";
  tag.textContent = CSS;
  document.head.append(tag);
  return () => tag.remove();
}

// src/client/title.ts
var OFFICIAL_TITLE = "DeepSeek Harness";
var SUFFIX = ` \u2014 ${OFFICIAL_TITLE}`;
function brandTitle(upstream, name) {
  if (upstream === OFFICIAL_TITLE) return name;
  if (upstream.endsWith(SUFFIX)) return upstream.slice(0, -OFFICIAL_TITLE.length) + name;
  return null;
}
function installTitle(store) {
  let original = null;
  let written = null;
  let observer = null;
  let windowStart = 0;
  let writes = 0;
  let blocked = false;
  const restore = () => {
    if (written !== null && original !== null && document.title === written)
      document.title = original;
    original = null;
    written = null;
  };
  const update = () => {
    const settings = store.getSnapshot();
    if (!settings.customizeTitle || blocked) return;
    const current = document.title;
    const source = current === written && original !== null ? original : current;
    const next = brandTitle(source, settings.name ?? OFFICIAL_TITLE);
    if (next === null) {
      original = null;
      written = null;
      return;
    }
    original = source;
    if (current === next) return;
    const now = Date.now();
    if (now - windowStart > 100) {
      windowStart = now;
      writes = 0;
    }
    if (++writes > 8) {
      blocked = true;
      observer?.disconnect();
      restore();
      console.warn(
        "[dsh-brand-setting] Title customization stopped: another title writer may be active."
      );
      return;
    }
    written = next;
    document.title = next;
  };
  const synchronize = () => {
    if (!store.getSnapshot().customizeTitle) {
      observer?.disconnect();
      observer = null;
      restore();
      blocked = false;
      return;
    }
    if (!observer && !blocked) {
      observer = new MutationObserver(() => {
        if (document.title !== written) update();
      });
      observer.observe(document.head, { childList: true, characterData: true, subtree: true });
    }
    update();
  };
  const unsubscribe = store.subscribe(synchronize);
  synchronize();
  return () => {
    unsubscribe();
    observer?.disconnect();
    restore();
  };
}

// src/client/index.tsx
var inject = ["slots", "locale"];
function apply(ctx) {
  const storage = browserStorage();
  const store = new BrandStore(storage);
  const face = () => ({ hooks: { settings: store } });
  ctx.effect(installStyles, "brand-studio: styles");
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), "brand-studio: locale");
  ctx.effect(() => {
    const listener = (event) => {
      if (event.storageArea === storage && (event.key === STORAGE_KEY || event.key === null))
        store.acceptExternal(event.key === null ? null : event.newValue);
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, "brand-studio: storage");
  ctx.effect(() => store.hydrateFromServer(), "brand-studio: server-sync");
  ctx.effect(() => installTitle(store), "brand-studio: title");
  ctx.effect(() => installHero(store), "brand-studio: hero");
  for (const slot of ["sidebar.brand.mark", "conversation.hero.brand.mark"])
    ctx.slots.inject(slot, () => {
      let release;
      const sync = () => {
        if (store.getSnapshot().logo !== null) {
          if (!release) {
            try {
              release = ctx.slots.register({ name: slot, priority: -10, inject: face }, BrandMark);
            } catch (error) {
              console.warn(
                "[dsh-brand-setting] Cannot replace the logo slot; check for a conflicting branding plugin.",
                error
              );
            }
          }
        } else {
          release?.();
          release = void 0;
        }
      };
      sync();
      const unsubscribe = store.subscribe(sync);
      return () => {
        unsubscribe();
        release?.();
      };
    });
  ctx.slots.inject("sidebar.brand.name", () => {
    let release;
    const sync = () => {
      const settings = store.getSnapshot();
      if (settings.name !== null || settings.badge !== null || settings.nameMode === "image" && settings.wordmark !== null) {
        if (!release) {
          try {
            release = ctx.slots.register(
              { name: "sidebar.brand.name", priority: -10, inject: face },
              BrandName
            );
          } catch (error) {
            console.warn(
              "[dsh-brand-setting] Cannot replace the name slot; check for a conflicting branding plugin.",
              error
            );
          }
        }
      } else {
        release?.();
        release = void 0;
      }
    };
    sync();
    const unsubscribe = store.subscribe(sync);
    return () => {
      unsubscribe();
      release?.();
    };
  });
  ctx.slots.inject(
    "settings.section",
    () => ctx.slots.register(
      {
        name: "settings.section",
        id: "dsh-brand-setting",
        order: 1e3,
        label: () => ctx.locale.bind(NS)("nav"),
        locale: NS,
        inject: () => ({
          ...face(),
          save: (settings) => store.commit(settings)
        })
      },
      BrandingPanel
    )
  );
}
return module.exports; } });
//# sourceMappingURL=client.js.map
