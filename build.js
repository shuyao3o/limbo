/* 构建 dist：只复制发布所需文件，剔除调试与开发文件 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const DIST = path.join(ROOT, "dist");

const FILES = [
  "index.html",
  "style.css",
  "app.js",
  "data.js",
  "assets/bg.png"
];

fs.rmSync(DIST, { recursive: true, force: true });

let total = 0;
for (const rel of FILES) {
  const src = path.join(ROOT, rel);
  const dst = path.join(DIST, rel);
  if (!fs.existsSync(src)) {
    console.error("missing: " + rel);
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  const size = fs.statSync(dst).size;
  total += size;
  console.log(rel.padEnd(18) + (size / 1024).toFixed(1) + " KB");
}

console.log("-".repeat(30));
console.log("合计 " + (total / 1024).toFixed(1) + " KB（上限 10240 KB）");
console.log("dist 已生成：" + DIST);
