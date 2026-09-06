#!/usr/bin/env node
/**
 * Bundle index.html, styles, vendor and app scripts into one offline HTML file.
 * Fails if the output contains external script src or http(s) URLs.
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DIST_DIR = join(ROOT, "dist");
const OUT_FILE = join(DIST_DIR, "SeaHorse_3D_viewer.html");

const BODY_HTML = `  <div id="viewport"></div>
  <div id="legend" class="panel"></div>
  <div id="toolbar" class="panel">
    <button id="btnRuler">Ruler</button>
    <button id="btnClear">Clear measurement</button>
    <button id="btnWater">Waterline</button>
    <button id="btnDecks">Decks</button>
    <button id="btnGrid">Grid</button>
    <button id="btnStructures">Structures</button>
    <button id="btnThrusters">Thrusters</button>
    <button id="btnReset">Default view</button>
  </div>
  <div id="readout" class="panel"></div>
  <div id="help" class="panel">
    <b>Controls</b><br>
    Rotate — LMB, zoom — wheel, pan — RMB.<br>
    Measure — press Ruler, then click two points on the hull (snaps to envelope corners).
  </div>`;

const SRC_ORDER = [
  "ship-data.js",
  "scene-setup.js",
  "hull-envelope.js",
  "annotations.js",
  "dimension-annotations.js",
  "propulsion.js",
  "topside.js",
  "ruler.js",
  "ui.js",
  "main.js"
];

function read(path) {
  return readFileSync(path, "utf8");
}

function listDataScripts() {
  const dataDir = join(ROOT, "data");
  if (!existsSync(dataDir)) return [];
  return readdirSync(dataDir)
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => join(dataDir, f));
}

function buildAppScript() {
  const parts = [];
  for (const file of listDataScripts()) {
    parts.push(read(file));
  }
  for (const name of SRC_ORDER) {
    parts.push(read(join(ROOT, "src", name)));
  }
  return parts.join("\n\n");
}

function buildHtml() {
  const css = read(join(ROOT, "styles", "viewer.css"));
  const three = read(join(ROOT, "vendor", "three.r128.min.js"));
  const orbit = read(join(ROOT, "vendor", "OrbitControls.js"));
  const app = buildAppScript();

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seahorse — 3D scaled plan (MVP)</title>
<style>
${css}
</style>
</head>
<body>
${BODY_HTML}

  <script>${three}</script>
  <script>${orbit}</script>
  <script>${app}</script>
</body>
</html>
`;
}

function verifyOffline(html) {
  if (/<script\s+[^>]*src\s*=/i.test(html)) {
    throw new Error("Build verification failed: output contains <script src=...>");
  }

  // Check markup outside inline <script> blocks (vendor JS may contain literal URL strings).
  const markupOnly = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  if (/https?:\/\//i.test(markupOnly)) {
    throw new Error("Build verification failed: markup contains http(s) URL");
  }
}

mkdirSync(DIST_DIR, { recursive: true });
const html = buildHtml();
verifyOffline(html);
writeFileSync(OUT_FILE, html, "utf8");
console.log(`Wrote ${OUT_FILE} (${html.length} bytes)`);
