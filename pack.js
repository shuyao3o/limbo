/* 打包 dist 为 zip（zip 内路径必须为正斜杠，index.html 在根目录） */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = __dirname;
const DIST = path.join(ROOT, "dist");
const OUT = path.join(ROOT, "limbo-1.0.1.zip");

/* ---- 收集文件，保留相对路径并转正斜杠 ---- */
function walk(dir, base) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = base ? base + "/" + name : name;
    if (fs.statSync(full).isDirectory()) out.push(...walk(full, rel));
    else out.push({ full, rel });
  }
  return out;
}

const files = walk(DIST, "");

/* ---- 最小 zip 写入器 ---- */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function u16(n) { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b; }
function u32(n) { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; }

const locals = [];
const centrals = [];
let offset = 0;

for (const f of files) {
  const nameBuf = Buffer.from(f.rel, "utf8");
  const raw = fs.readFileSync(f.full);
  const crc = crc32(raw);
  const comp = zlib.deflateRawSync(raw, { level: 9 });
  const isDeflated = comp.length < raw.length;
  const data = isDeflated ? comp : raw;
  const method = isDeflated ? 8 : 0;

  const local = Buffer.concat([
    u32(0x04034b50), u16(20), u16(0x0800), u16(method), u16(0), u16(0),
    u32(crc), u32(data.length), u32(raw.length), u16(nameBuf.length), u16(0),
    nameBuf, data
  ]);
  locals.push(local);

  centrals.push(Buffer.concat([
    u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(method), u16(0), u16(0),
    u32(crc), u32(data.length), u32(raw.length),
    u16(nameBuf.length), u16(0), u16(0), u16(0), u16(0), u32(0),
    u32(offset), nameBuf
  ]));

  offset += local.length;
}

const centralBuf = Buffer.concat(centrals);
const end = Buffer.concat([
  u32(0x06054b50), u16(0), u16(0),
  u16(files.length), u16(files.length),
  u32(centralBuf.length), u32(offset), u16(0)
]);

fs.writeFileSync(OUT, Buffer.concat([...locals, centralBuf, end]));

console.log("zip: " + (fs.statSync(OUT).size / 1024).toFixed(1) + " KB");
for (const f of files) console.log("  " + f.rel + "  " + (fs.statSync(f.full).size / 1024).toFixed(1) + " KB");
