"use strict";

const { readFile } = require("node:fs/promises");
const { createServer } = require("node:http");
const { resolve } = require("node:path");

const host = "127.0.0.1";
const port = 8765;
const origin = `http://${host}:${port}`;
const home = "/website/index.html";
const assets = new Map([
  [home, "text/html; charset=utf-8"],
  ["/website/theme.css", "text/css; charset=utf-8"],
  ["/website/reports.css", "text/css; charset=utf-8"],
  ["/website/review.js", "text/javascript; charset=utf-8"],
  ["/website/reports.js", "text/javascript; charset=utf-8"],
  ["/demo-cases.js", "text/javascript; charset=utf-8"],
  ["/icons/icon32.png", "image/png"],
  ["/icons/icon128.png", "image/png"]
]);

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  const pathname = request.url.split("?")[0];
  if (pathname === "/" || pathname === "/website/") {
    response.writeHead(302, { Location: home }).end();
    return;
  }
  const type = assets.get(pathname);
  if (!type) {
    response.writeHead(404).end("Not found");
    return;
  }
  try {
    const body = await readFile(resolve(__dirname, "..", "." + pathname));
    response.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" });
    response.end(body);
  } catch {
    response.writeHead(500).end("The report file could not be loaded.");
  }
});

server.listen(port, host, () => console.log(`BAware reports are running at ${origin}/`));
