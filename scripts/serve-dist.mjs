import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";

const root = resolve("dist");
const port = Number(process.env.PORT ?? 4173);
const host = process.env.HOST ?? "0.0.0.0";

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".mp4": "video/mp4"
};

createServer((request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
  let filePath = join(root, decodeURIComponent(url.pathname));

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    if (url.pathname.startsWith("/assets/")) {
      response.statusCode = 404;
      response.end("Not found");
      return;
    }
    filePath = join(root, "index.html");
  }

  response.setHeader("Content-Type", types[extname(filePath)] ?? "application/octet-stream");
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(filePath)
    .on("error", () => {
      if (!response.headersSent) {
        response.statusCode = 404;
        response.end("Not found");
      } else {
        response.end();
      }
    })
    .pipe(response);
}).listen(port, host, () => {
  console.log(`Serving ${root} at http://${host}:${port}`);
});
