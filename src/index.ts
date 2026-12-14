import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import type { Context } from "@deepseek-ai/cordis";

export const name = "ui-brand-studio";

const SETTINGS_ENDPOINT = "/dsh-brand-setting/settings";
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB (covers two normalized 256 KB PNGs + metadata)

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
}

/** Host entry: persists branding settings to $DSH_HOME/brand-setting.json so clearing browser cache preserves them. */
export function apply(ctx: Context): void {
  const filePath = join(resolveDshHome(), "brand-setting.json");

  ctx.inject(["webServer" as never], (scope) => {
    const webServer = (scope as unknown as { webServer?: WebServerLike }).webServer;
    if (!webServer || typeof webServer.register !== "function") return;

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
