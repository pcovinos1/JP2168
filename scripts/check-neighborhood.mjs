import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "vite";

const load = path => JSON.parse(readFileSync(path, "utf8"));
const original = load("docs/jp2168/original.json");
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
try {
  const { migrateNeighborhood, coverage } = await server.ssrLoadModule("/src/data/neighborhood.ts");
  const base = { galleries: original.galleries, pointsOfInterest: original.points };
  const result = migrateNeighborhood(base);
  assert.deepEqual(migrateNeighborhood(result), result);
  assert.equal(result.site.verified, true);
  assert.equal(result.pointsOfInterest.length, 35);
  assert.equal(result.pointsOfInterest.filter(p => p.verified).length, 23);
  assert.equal(new Set(result.pointsOfInterest.map(p => p.category)).size, 7);
  result.pointsOfInterest.forEach((p, index) => {
    const record = original.points[index];
    for (const key of Object.keys(record)) assert.equal(p[key], record[key]);
    assert(p.lat > coverage.south && p.lat < coverage.north);
    assert(p.lng > coverage.west && p.lng < coverage.east);
    assert(p.source && p.district);
  });
  const custom = { ...original.points[0], visible: false, x: 26, category: "Personal", photo: "local.jpg" };
  const edited = { ...result.pointsOfInterest[2], lat: -12.092, number: "A" };
  const migrated = migrateNeighborhood({ ...base, pointsOfInterest: [custom, edited] });
  assert.equal(migrated.pointsOfInterest.length, 2);
  assert.equal(migrated.pointsOfInterest[0].verified, false);
  for (const key of Object.keys(custom)) assert.equal(migrated.pointsOfInterest[0][key], custom[key]);
  assert.deepEqual(migrated.pointsOfInterest[1], edited);
  assert.deepEqual(migrateNeighborhood({...result,pointsOfInterest:[]}).pointsOfInterest, []);
  console.log("JP2168 · 35/35, 7 categorías, 23 verificadas, 12 pendientes. Migración y personalizaciones OK.");
} finally {
  await server.close();
}
