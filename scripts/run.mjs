// NOTE FOR READERS OF THIS REPOSITORY
// This is the script that made data/, kept here so the method can be read line by line. It does not run from this
// repository alone: it imports Plotlay's engine (src/core/gtfs.js, transitroute.js, transitcompare.js,
// transitscenario.js, transitrun.js), which is not published as code and is not in this repository. Its argument
// <app repo> is a copy of Plotlay's own source.
// Its other inputs are open data and can be fetched again:
//   raw/gtfs/perth-2022-09.zip, perth-2026-11.zip   the two timetables (scripts/download_feeds.sh)
//   raw/suburbs.geojson                             ABS suburbs and localities (code, name)
//   ../transit-45-minutes-build/raw/osm/perth-walk.geojsonseq and ../transit-45-minutes-build/out/people-perth.json
//       Perth's walkable ways from OpenStreetMap and the residents per mesh block, made by extract_walkways.sh and
//       residents_per_mesh_block.py in https://github.com/cjmuldoon/plotlay-transit-45-minutes (scripts/)
// The README's method section is enough to repeat the comparison with an open-source router on the same inputs.
//
// The Perth METRONET showcase pipeline. Two timetables the Public Transport Authority of WA published as GTFS (free
// of charge from the Transperth website): the feed of 15 September 2022 (a Wayback Machine copy), read for Wednesday
// 21 September 2022, before the Airport line opened; and the feed of 26 November 2026, read for Wednesday 2 December
// 2026, with the Airport, Ellenbrook and Thornlie-Cockburn lines and the Yanchep and Byford extensions running.
// For both: the median trip TO Perth Station arriving between 08:00 and 09:00 (every minute), by public transport and
// walking at an adult's 5.1 km/h along OpenStreetMap's walkable ways (the same November 2026 network for both), at
// most 1,200 m to the first stop and from the last, up to 3 changes, per 150 m cell. Then the change, cell for cell
// (Plotlay's core/transitcompare.js), the residents in each class (ABS 2021 mesh blocks) and the suburbs ranked
// (ABS Suburbs and Localities 2021).
//   node --max-old-space-size=8192 run.mjs <app repo>
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { open } from 'node:fs/promises';

const [REPO] = process.argv.slice(2);
const im = (f) => import(path.join(REPO, f));
const G = await im('src/core/gtfs.js'), R = await im('src/core/transitroute.js'), CMP = await im('src/core/transitcompare.js'), RUN = await im('src/core/transitrun.js');
const B = path.dirname(new URL(import.meta.url).pathname), OUT = path.join(B, 'out'); fs.mkdirSync(OUT, { recursive: true });
const T45 = path.join(B, '..', 'transit-45-minutes-build');
export const PLACE = { name: 'Perth Station', ll: [-31.9509, 115.8600] };
const BEFORE = { v: '2022-09-15', file: 'perth-2022-09.zip', day: '2022-09-21' }, AFTER = { v: '2026-11-26', file: 'perth-2026-11.zip', day: '2026-12-02' };
const FROM = '08:00', TO = '09:00', BANDS = [15, 30, 45, 60], CELL = 150;
const WALKABLE = new Set(['footway', 'path', 'pedestrian', 'living_street', 'residential', 'service', 'unclassified', 'tertiary', 'tertiary_link', 'secondary', 'secondary_link', 'primary', 'primary_link', 'steps', 'track', 'cycleway', 'corridor', 'road', 'bridleway', 'trunk', 'trunk_link', 'platform']);
async function walkGraph(file, f) {
    const key = (x, y) => (Math.round(x * 2) + 2 ** 20) * 2 ** 21 + (Math.round(y * 2) + 2 ** 20);
    const lines = [];
    const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
    for await (let l of rl) {
        if (l.charCodeAt(0) === 0x1e) l = l.slice(1);
        if (!l) continue;
        const ft = JSON.parse(l), t = ft.properties || {};
        if (!WALKABLE.has(t.highway) || /^(no|private)$/.test(t.foot || '') || /^(no|private)$/.test(t.access || '') || t.area === 'yes') continue;
        const c = ft.geometry.coordinates, xy = new Float64Array(c.length * 2);
        for (let i = 0; i < c.length; i++) { const q = f.toXY(c[i][1], c[i][0]); xy[i * 2] = q[0]; xy[i * 2 + 1] = q[1]; }
        lines.push(xy);
    }
    const seen = new Map();
    for (const xy of lines) for (let i = 0; i < xy.length; i += 2) { const k = key(xy[i], xy[i + 1]); seen.set(k, (seen.get(k) || 0) + ((i === 0 || i === xy.length - 2) ? 2 : 1)); }
    const idx = new Map(), xs = [], ys = [], ea = [], eb = [], el = [];
    const node = (x, y, k) => { let n = idx.get(k); if (n == null) { n = xs.length; idx.set(k, n); xs.push(x); ys.push(y); } return n; };
    for (const xy of lines) {
        let a = node(xy[0], xy[1], key(xy[0], xy[1])), len = 0;
        for (let i = 2; i < xy.length; i += 2) {
            len += Math.hypot(xy[i] - xy[i - 2], xy[i + 1] - xy[i - 1]);
            const k = key(xy[i], xy[i + 1]);
            if (seen.get(k) >= 2 || i === xy.length - 2 || len > 120) { const b = node(xy[i], xy[i + 1], k); if (a !== b && len > 0) { ea.push(a); eb.push(b); el.push(len); } a = b; len = 0; }
        }
    }
    const n = xs.length, off = new Int32Array(n + 1);
    for (let i = 0; i < ea.length; i++) { off[ea[i] + 1]++; off[eb[i] + 1]++; }
    for (let i = 0; i < n; i++) off[i + 1] += off[i];
    const to = new Int32Array(off[n]), len = new Float32Array(off[n]), fill = off.slice(0, n);
    for (let i = 0; i < ea.length; i++) { to[fill[ea[i]]] = eb[i]; len[fill[ea[i]]++] = el[i]; to[fill[eb[i]]] = ea[i]; len[fill[eb[i]]++] = el[i]; }
    return { n, x: Float64Array.from(xs), y: Float64Array.from(ys), off, to, len, edges: ea.length, km: Math.round(el.reduce((t, v) => t + v, 0) / 1000) };
}
async function feed({ v, file, day }) {
    const fh = await open(path.join(B, 'raw/gtfs', file)), { size } = await fh.stat();
    const tt = await G.readGtfs({ size, read: async (o, n) => { const b = new Uint8Array(n); await fh.read(b, 0, n, o); return b; } }, { date: day, from: '06:00', to: '10:15', shapes: true, feedName: 'Public Transport Authority of WA', licence: 'PTA data licence' });
    await fh.close(); tt.feeds = [{ name: 'Public Transport Authority of WA', publisher: 'Public Transport Authority of WA', licence: 'PTA data licence', version: v }];
    return tt;
}
// trips per train line arriving at Perth or Perth Underground or Elizabeth Quay... simply: trips of each train route in the window read
const trainTrips = (tt) => { const o = {}; for (let p = 0; p < tt.patterns.n; p++) { const r = tt.routes[tt.patterns.route[p]]; if (r.mode !== 'train') continue; const k = r.long || r.short || r.id; o[k] = (o[k] || 0) + tt.patterns.tripOff[p + 1] - tt.patterns.tripOff[p]; } return o; };
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const t0 = performance.now(), log = (...a) => console.log(`[${Math.round((performance.now() - t0) / 1000)} s]`, ...a);

const ttB = await feed(BEFORE), ttA = await feed(AFTER);
log('feeds', JSON.stringify(G.describe(ttB)), JSON.stringify(G.describe(ttA)));
const linesB = trainTrips(ttB), linesA = trainTrips(ttA);
log('train trips 06:00-10:15', JSON.stringify(linesB), JSON.stringify(linesA));
const f = R.frameAt(PLACE.ll[0], PLACE.ll[1]);
const graph = await walkGraph(path.join(T45, 'raw/osm/perth-walk.geojsonseq'), f);
log('walk graph', graph.n, 'nodes', graph.km, 'km');
const opts = { origins: [PLACE.ll], from: FROM, to: TO, step: 60, bands: BANDS, transfers: 3, walker: 'adult', walkMaxM: 1200, stat: 'median', direction: 'to', graph, frame: f, cell: CELL };
const real = CMP.compareTransit(ttB, { ...opts, after: ttA });
log('real', JSON.stringify(real.change.stats));

const people = JSON.parse(fs.readFileSync(path.join(T45, 'out/people-perth.json'), 'utf8'));
const blocks = people.blocks.map((b) => ({ rings: b.rings, value: b.people }));
const subs = JSON.parse(fs.readFileSync(path.join(B, 'raw/suburbs.geojson'), 'utf8')).features.flatMap((ft) => (ft.geometry.type === 'Polygon' ? [ft.geometry.coordinates] : ft.geometry.coordinates).map((poly) => ({ key: ft.properties.code, name: ft.properties.name, rings: poly.map((r) => r.map(([x, y]) => [y, x])) })));
const withPeople = (cmp) => {
    const sp = CMP.spreadOver(cmp.change, blocks), pc = CMP.peopleByClass(cmp.change, sp), ups = BANDS;
    const within = (run) => { const v = RUN.valuesInBands(run.grid, ups, blocks); let a = 0, n = 0; return run.bands.map((bd, i) => { a += bd.km2; n += v.byBand[i]; return { minutes: bd.minutes_to, km2: Math.round(a * 10) / 10, people: Math.round(n) }; }); };
    const ranked = CMP.areasChange(cmp.change, subs, { spread: sp });
    const cls = cmp.change.classes.map((c, i) => ({ key: c.key, name: c.name, minutes_slower: c.minutes_slower, km2: c.km2, people: Math.round(pc.byClass[i]) }));
    const sum = (re) => cls.filter((c) => re.test(c.key)).reduce((t, c) => t + c.people, 0);
    return { sp, classes: cls, before: within(cmp.before), after: within(cmp.after), ranked, people: { total: Math.round(pc.total), slower: sum(/^S\d|LOST/), slower_5: sum(/^S(05|10|20)|LOST/), slower_10: sum(/^S(10|20)|LOST/), quicker: sum(/^Q\d|GAIN/), same: sum(/SAME/), lost: sum(/LOST/) } };
};
const P = withPeople(real);
// residents newly within 45 minutes, and no longer within 45 (cell by cell, the change grid's before and after minutes)
const at45 = (() => { const g = real.change.grid; let gained = 0, lost = 0, both = 0; for (let c = 0; c < g.before.length; c++) { const v = P.sp.perCell[c]; if (!v) continue; const b = g.before[c] !== 255 && g.before[c] <= 45, a = g.after[c] !== 255 && g.after[c] <= 45; if (a && !b) gained += v; else if (b && !a) lost += v; else if (a && b) both += v; } return { gained: Math.round(gained), lost: Math.round(lost), both: Math.round(both) }; })();
log('45 min', JSON.stringify(at45));
log('people', JSON.stringify(P.people), 'before', JSON.stringify(P.before), 'after', JSON.stringify(P.after));
log('quickened', JSON.stringify(P.ranked.filter((r) => r.people >= 500).slice(-20).map((r) => [r.name, r.change_min, r.before_min, r.after_min, r.people, r.at_least])));
log('slowed', JSON.stringify(P.ranked.filter((r) => r.people >= 500).slice(0, 15).map((r) => [r.name, r.change_min, r.before_min, r.after_min, r.people, r.at_least])));
// suburbs merged across their parts (a suburb in two pieces is ranked once by its residents)
const gj = (cmp, pp) => ({ type: 'FeatureCollection', features: cmp.change.classes.filter((c) => c.cells).flatMap((c) => c.parts.map((part) => ({ type: 'Feature', properties: { key: c.key, change: c.name, minutes_slower: c.minutes_slower, area_km2: c.km2, residents: pp.classes.find((x) => x.key === c.key).people },
    geometry: { type: 'Polygon', coordinates: [part.ring, ...part.holes].map((r) => [...r, r[0]].map(([la, ln]) => [Math.round(ln * 1e5) / 1e5, Math.round(la * 1e5) / 1e5])) } }))) });
const keepRun = (run) => ({ summary: { ...run.summary, feeds: (run.summary.feeds || []) }, grid: { ...run.grid, minutes: b64(run.grid.minutes) }, routes: run.routes });
fs.writeFileSync(path.join(OUT, 'change.geojson'), JSON.stringify(gj(real, P)));
fs.writeFileSync(path.join(OUT, 'cmp.json'), JSON.stringify({ before: keepRun(real.before), after: keepRun(real.after), report: real.report, trips_before: real.trips_before, trips_after: real.trips_after, breaks: real.change.breaks, limit: real.change.limit, stats: real.change.stats }));
const bandsGj = (run, tag) => ({ type: 'FeatureCollection', features: run.bands.flatMap((b) => b.parts.map((p) => ({ type: 'Feature', properties: { timetable: tag, band: b.name, key: b.key, minutes_to: b.minutes_to }, geometry: { type: 'Polygon', coordinates: [p.ring, ...p.holes].map((r) => [...r, r[0]].map(([la, ln]) => [Math.round(ln * 1e5) / 1e5, Math.round(la * 1e5) / 1e5])) } }))) });
fs.writeFileSync(path.join(OUT, 'bands-2022.geojson'), JSON.stringify(bandsGj(real.before, '2022')));
fs.writeFileSync(path.join(OUT, 'bands-2026.geojson'), JSON.stringify(bandsGj(real.after, '2026')));
const rows = P.ranked.filter((r) => r.people >= 50);
fs.writeFileSync(path.join(OUT, 'suburbs.csv'), ['code,suburb,residents,residents_slower,before_min,after_min,change_min,at_least,within_60_before,within_60_after', ...rows.map((r) => [r.key, `"${r.name}"`, r.people, r.people_slower, r.before_min ?? '', r.after_min ?? '', r.change_min, r.at_least ? 'yes' : 'no', r.within_before, r.within_after].join(','))].join('\n') + '\n');
const pick = (r) => ({ suburb: r.name, residents: r.people, residents_slower: r.people_slower, before_min: r.before_min, after_min: r.after_min, change_min: r.change_min, at_least: r.at_least });
const numbers = { made: new Date().toISOString().slice(0, 10), place: PLACE, window: { direction: 'to', from: FROM, to: TO, step_min: 1, stat: 'median', bands: BANDS, cell_m: CELL, walker: 'adult, 5.1 km/h', walk_max_m: 1200, transfers: 3, walking: `OpenStreetMap walkable ways, ${graph.km.toLocaleString('en-AU')} km` },
    before: { feed: BEFORE.v, day: BEFORE.day, ...G.describe(ttB), train_trips: linesB }, after: { feed: AFTER.v, day: AFTER.day, ...G.describe(ttA), train_trips: linesA },
    residents_total: people.total, stats: real.change.stats, classes: P.classes, within_before: P.before, within_after: P.after, people: P.people, at45,
    most_quickened: P.ranked.filter((r) => r.people >= 500 && r.change_min < 0).slice(-15).reverse().map(pick), most_slowed: P.ranked.filter((r) => r.people >= 500 && r.change_min > 0).slice(0, 15).map(pick) };
fs.writeFileSync(path.join(B, 'numbers.json'), JSON.stringify(numbers, null, 1));
log('done');
