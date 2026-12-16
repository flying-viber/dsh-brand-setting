import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import type { Context } from "@deepseek-ai/cordis";

export const name = "ui-brand-studio";

const SETTINGS_ENDPOINT = "/dsh-brand-setting/settings";
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB (covers two normalized 256 KB PNGs + metadata)

interface BootConfig {
  loadingText: string | null;
  hidePreviewNotice: boolean;
}

function extractBootConfig(parsed: unknown): BootConfig {
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { loadingText: null, hidePreviewNotice: false };
  }
  const record = parsed as Record<string, unknown>;
  const loadingText = typeof record.loadingText === "string" ? record.loadingText.trim() : null;
  const hidePreviewNotice = record.hidePreviewNotice === true;
  return { loadingText, hidePreviewNotice };
}

function buildBootScript(loadingText: string | null, hidePreviewNotice: boolean): string {
  const cfg = JSON.stringify({ loadingText, hidePreviewNotice }).replaceAll("<", "\\u003c");
  return `<script data-dsh-brand-boot>(function(){var c=${cfg};var titles=["预览版说明","Preview Notice","プレビューに関するお知らせ","Aviso previo","Avis d'aperçu","Vorschauhinweis","Уведомление о предварительном просмотре","Aviso de visualização"];function patch(){if(c.loadingText!==null){var boot=document.querySelector("[data-dsh-boot]");if(boot){var wm=boot.querySelector('[class*="wordmark"]');if(wm){if(c.loadingText===""){wm.style.display="none";}else{wm.style.removeProperty("display");if(wm.textContent!==c.loadingText)wm.textContent=c.loadingText;}}}}if(c.hidePreviewNotice){var dialogs=document.querySelectorAll('[role="dialog"]');for(var i=0;i<dialogs.length;i++){var d=dialogs[i];var h=d.querySelector("h1,h2,h3,[role=heading]");var txt=h&&h.textContent?h.textContent.trim():"";if(titles.indexOf(txt)!==-1){d.style.display="none";if(d.parentElement&&d.parentElement.getAttribute("role")==="presentation")d.parentElement.style.display="none";var btn=d.querySelector("button");if(btn&&!btn.disabled&&!btn.dataset.dshBrandClicked){btn.dataset.dshBrandClicked="1";btn.click();}}}}}var mo=new MutationObserver(patch);mo.observe(document.documentElement,{childList:true,subtree:true});patch();})();</script>`;
}

/** Injects a tiny early boot script into index.html to customize [data-dsh-boot] wordmark and optionally suppress the Preview Notice modal. */
export function rewriteLoadingHtml(
  html: string,
  loadingText: string | null,
  hidePreviewNotice = false,
): string {
  if (loadingText === null && !hidePreviewNotice) return html;
  const script = buildBootScript(loadingText, hidePreviewNotice);
  const headClose = html.search(/<\/head>/i);
  if (headClose !== -1) {
    return html.slice(0, headClose) + script + html.slice(headClose);
  }
  return script + html;
}

function resolveDshHome(): string {
  const fromEnv = process.env.DSH_HOME;
  if (fromEnv && fromEnv.trim().length > 0) {
    return resolve(fromEnv.trim());
  }
  return join(homedir(), ".dsh");
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new Error("payload-too-large");
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks).toString("utf8");
}

interface WebServerLike {
  register: (route: {
    kind: "exact" | "prefix";
    path: string;
    handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>;
  }) => () => void;
  tapIndex?: (transform: (html: string) => string) => () => void;
}

/** Host entry: persists branding settings to $DSH_HOME/brand-setting.json so clearing browser cache preserves them. */
export function apply(ctx: Context): void {
  const filePath = join(resolveDshHome(), "brand-setting.json");
  let cachedBoot: BootConfig = { loadingText: null, hidePreviewNotice: false };

  void readFile(filePath, "utf8")
    .then((raw) => {
      cachedBoot = extractBootConfig(JSON.parse(raw));
    })
    .catch(() => {
      // Ignore missing or unreadable settings file on startup.
    });

  ctx.inject(["webServer" as never], (scope) => {
    const webServer = (scope as unknown as { webServer?: WebServerLike }).webServer;
    if (!webServer || typeof webServer.register !== "function") return;

    const tapIndex = webServer.tapIndex;
    if (typeof tapIndex === "function") {
      scope.effect(
        () =>
          tapIndex.call(webServer, (html) =>
            rewriteLoadingHtml(html, cachedBoot.loadingText, cachedBoot.hidePreviewNotice),
          ),
        "brand-studio: loading-html",
      );
    }

    scope.effect(() => {
      return webServer.register({
        kind: "exact",
        path: SETTINGS_ENDPOINT,
        handler: async (req, res) => {
          const method = (req.method ?? "GET").toUpperCase();
          if (method === "GET") {
            try {
              const raw = await readFile(filePath, "utf8");
              sendJson(res, 200, JSON.parse(raw));
            } catch (err) {
              if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
                sendJson(res, 200, null);
              } else {
                sendJson(res, 500, { error: "read-failed" });
              }
            }
            return;
          }

          if (method === "PUT" || method === "POST") {
            try {
              const raw = await readBody(req);
              const parsed: unknown = JSON.parse(raw);
              if (
                parsed === null ||
                typeof parsed !== "object" ||
                Array.isArray(parsed) ||
                (parsed as Record<string, unknown>).version !== 1
              ) {
                sendJson(res, 400, { error: "invalid-settings" });
                return;
              }
              await mkdir(dirname(filePath), { recursive: true });
              const tmp = `${filePath}.tmp`;
              await writeFile(tmp, JSON.stringify(parsed, null, 2), "utf8");
              await rename(tmp, filePath);
              cachedBoot = extractBootConfig(parsed);
              sendJson(res, 200, { ok: true });
            } catch (err) {
              const msg = err instanceof Error ? err.message : "write-failed";
              sendJson(res, msg === "payload-too-large" ? 413 : 400, { error: msg });
            }
            return;
          }

          sendJson(res, 405, { error: "method-not-allowed" });
        },
      });
    }, "brand-studio: settings-api");
  });
}
