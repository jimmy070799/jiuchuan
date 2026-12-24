// Shrinks a Blender GLB: 16-bit positions, 8-bit normals and colours, shared corners merged, no UVs (the game makes them).
import fs from 'fs';
const [, , src, dst] = process.argv, buf = fs.readFileSync(src), jl = buf.readUInt32LE(12), J = JSON.parse(buf.subarray(20, 20 + jl)), bin = buf.subarray(28 + jl);
const T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, MAX = { 5121: 255, 5123: 65535, 5126: 1 };
const read = (i) => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], n = N[a.type], C = T[a.componentType], o = (v.byteOffset || 0) + (a.byteOffset || 0); return { n, count: a.count, max: a.normalized ? MAX[a.componentType] : 1, d: new C(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + a.count * n * C.BYTES_PER_ELEMENT)) }; };
const out = { asset: { version: '2.0', generator: 'Blender + tools/pack.mjs' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [], buffers: [] };
const chunks = []; let off = 0;
const view = (arr, target, stride) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), p = (4 - b.length % 4) % 4; chunks.push(b, Buffer.alloc(p)); out.bufferViews.push({ buffer: 0, byteOffset: off, byteLength: b.length, target, ...(stride ? { byteStride: stride } : {}) }); off += b.length + p; return out.bufferViews.length - 1; };
const acc = (o) => out.accessors.push(o) - 1;
for (const nd of J.nodes) {
  if (nd.mesh == null) continue; const pr = J.meshes[nd.mesh].primitives[0], P = read(pr.attributes.POSITION), Q = read(pr.attributes.NORMAL), C = pr.attributes.COLOR_0 != null ? read(pr.attributes.COLOR_0) : null, I = read(pr.indices);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.count * 3; i++) { lo[i % 3] = Math.min(lo[i % 3], P.d[i]); hi[i % 3] = Math.max(hi[i % 3], P.d[i]); }
  const mid = lo.map((v, k) => (v + hi[k]) / 2), half = Math.max(...lo.map((v, k) => (hi[k] - v) / 2), 1e-4);
  const map = new Map(), pos = [], nor = [], col = [], idx = [];
  for (const i of I.d) {
    const p = [0, 1, 2].map((k) => Math.round((P.d[i * 3 + k] - mid[k]) / half * 32767)), n = [0, 1, 2].map((k) => Math.round(Q.d[i * 3 + k] * 127)), c = [0, 1, 2].map((k) => C ? Math.max(0, Math.min(255, Math.round(C.d[i * C.n + k] / C.max * 255))) : 255), key = [...p, ...n, ...c].join();
    let j = map.get(key); if (j == null) { j = pos.length / 4; map.set(key, j); pos.push(...p, 0); nor.push(...n, 0); col.push(...c, 255); } idx.push(j);
  }
  const cnt = pos.length / 4, mm = [0, 1, 2].map((k) => { let a = 1e9, b = -1e9; for (let i = 0; i < cnt; i++) { a = Math.min(a, pos[i * 4 + k]); b = Math.max(b, pos[i * 4 + k]); } return [a, b]; });
  const big = cnt > 65535, at = { POSITION: acc({ bufferView: view(new Int16Array(pos), 34962, 8), componentType: 5122, normalized: true, count: cnt, type: 'VEC3', min: mm.map((m) => m[0]), max: mm.map((m) => m[1]) }), NORMAL: acc({ bufferView: view(new Int8Array(nor), 34962, 4), componentType: 5120, normalized: true, count: cnt, type: 'VEC3' }), COLOR_0: acc({ bufferView: view(new Uint8Array(col), 34962), componentType: 5121, normalized: true, count: cnt, type: 'VEC4' }) };
  const ii = acc({ bufferView: view(big ? new Uint32Array(idx) : new Uint16Array(idx), 34963), componentType: big ? 5125 : 5123, count: idx.length, type: 'SCALAR' });
  out.scenes[0].nodes.push(out.nodes.push({ name: nd.name.replaceAll('.', '__'), mesh: out.meshes.push({ name: nd.name, primitives: [{ attributes: at, indices: ii }] }) - 1, translation: mid, scale: [half, half, half] }) - 1);
}
out.buffers.push({ byteLength: off }); let js = Buffer.from(JSON.stringify(out)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
const h = Buffer.alloc(20); h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + off, 8); h.writeUInt32LE(js.length, 12); h.write('JSON', 16); const h2 = Buffer.alloc(8); h2.writeUInt32LE(off, 0); h2.write('BIN\0', 4);
fs.writeFileSync(dst, Buffer.concat([h, js, h2, ...chunks])); console.log('PACKED', dst, Math.round(fs.statSync(src).size / 1024), '->', Math.round(fs.statSync(dst).size / 1024), 'KB');
