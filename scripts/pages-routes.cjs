// GitHub Pages serves these files for deep links. Link previews work without JavaScript.
const { readFileSync, writeFileSync, mkdirSync } = require("node:fs");
const { join } = require("node:path");
const pages = require("../src/lib/page-meta.json");
const root = new URL(require("../package.json").homepage.replace(/\/?$/, "/"));
const cover = new URL("bmdub-cover.jpg", root).href;
const template = readFileSync("build/index.html", "utf8")
  .replace(/<title>.*?<\/title>/is, "")
  .replace(/<meta\b[^>]*(?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/gi, "")
  .replace(/<link\b[^>]*rel="canonical"[^>]*>/gi, "");
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
for (const [path, [title, description]] of Object.entries(pages)) {
  const missing = path === "/404";
  const route = path.slice(1);
  const url = new URL(route ? route + "/" : "", root).href;
  const meta = [
    ["name", "description", description],
    ["property", "og:type", "website"], ["property", "og:site_name", "BMDub Network"],
    ["property", "og:title", title], ["property", "og:description", description],
    ["property", "og:image", cover], ["property", "og:image:width", "1200"], ["property", "og:image:height", "630"],
    ["property", "og:image:alt", "A blue BMW F90 M5 on bronze wheels from the BMDub garage."],
    ["name", "twitter:card", "summary_large_image"],
    ...(missing ? [["name", "robots", "noindex"]] : [["property", "og:url", url]]),
  ];
  const head = '<title>'+esc(title)+'</title>'
    + (missing ? "" : '<link rel="canonical" href="'+esc(url)+'"/>')
    + meta.map(([a,k,v]) => '<meta '+a+'="'+k+'" content="'+esc(v)+'"/>').join("");
  const directory = missing ? "build" : join("build", route);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, missing ? "404.html" : "index.html"), template.replace("</head>", head+"</head>"));
}
