import fs from "node:fs";
import { connection } from "next/server";
import { BRAIN_DIR, DATA_DIR } from "@/lib/os-store";

export async function GET(request: Request) {
  // Cache Components: this stream is per-connection and must never be prerendered.
  await connection();
  const encoder = new TextEncoder();
  let watchers: fs.FSWatcher[] = [];
  let heartbeat: ReturnType<typeof setInterval> | null = null;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          // stream closed
        }
      };

      send("connected", { ok: true, ts: Date.now() });

      const onChange = (folder: string, filename: string | null) => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          send("file-changed", { folder, filename: filename || "workspace", ts: Date.now() });
        }, 180);
      };

      for (const [label, dir] of [
        ["data", DATA_DIR],
        ["brain", BRAIN_DIR],
      ] as const) {
        if (fs.existsSync(dir)) {
          try {
            const w = fs.watch(dir, (_ev, file) => onChange(label, file ? String(file) : null));
            watchers.push(w);
          } catch {
            // ignore watch errors
          }
        }
      }

      heartbeat = setInterval(() => send("ping", { ts: Date.now() }), 25000);

      request.signal.addEventListener("abort", () => {
        for (const w of watchers) w.close();
        watchers = [];
        if (heartbeat) clearInterval(heartbeat);
        if (debounceTimer) clearTimeout(debounceTimer);
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
    cancel() {
      for (const w of watchers) w.close();
      watchers = [];
      if (heartbeat) clearInterval(heartbeat);
      if (debounceTimer) clearTimeout(debounceTimer);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
