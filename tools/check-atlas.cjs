// Offline atlas checks. Run with Node, without a DOM, network or npm packages.
'use strict'
const assert = require('node:assert/strict')
const world = require('../site/world.json')

global.window = {}
for (const file of ['transit', 'symbols', 'poi', 'geography', 'diagram', 'cast']) {
  require('../site/atlas/' + file + '.js')
}
const {NijiRail: rail, NijiGeography: geo, NijiDiagram: diagram, NijiSymbols: symbols} = window
const {stations, lines, plan} = rail
const names = Object.keys(stations)
const places = geo.destinations(world)

function checkNetwork() {
  assert.equal(names.length, 120)
  assert.equal(lines.length, 20)
  assert.equal(world.lines.length, lines.length)
  const original = new Set()
  const edges = new Set()
  const colors = new Set()
  for (const [index, line] of lines.entries()) {
    const {id, color, stops, planned} = line
    assert.equal(id, index + 1)
    assert.equal(planned, id === 20, 'Only line 20 is planned')
    assert.match(color, /^#[a-f0-9]{6}$/i)
    assert(!colors.has(color.toLowerCase()), 'Duplicate line color ' + color)
    colors.add(color.toLowerCase())
    assert(stops.length >= 2)
    const loop = id === 3 || id === 9
    assert.equal(stops[0] === stops.at(-1), loop, 'Loop closure on line ' + id)
    assert.equal(new Set(stops).size, stops.length - Number(loop), 'Repeated stop on line ' + id)

    // Standalone descriptions such as “西郊方向” and collective names like
    // “北区各站” specify a direction or area, not individual stations.
    const sourcePath = world.lines[index][0].split(' — ')
    if (sourcePath.length > 1) {
      let cursor = -1
      for (const name of sourcePath.filter(n => !n.endsWith('各站'))) {
        original.add(name)
        cursor = stops.indexOf(name, cursor + 1)
        assert(cursor >= 0, 'Missing or out-of-order stop on line ' + id + ': ' + name)
      }
    }
    for (const [i, name] of stops.entries()) {
      assert(Object.hasOwn(stations, name), 'Unknown station ' + name)
      if (!i) continue
      const pair = [stops[i-1], name].sort().join('/')
      assert(!edges.has(pair), 'Overlapping track ' + pair)
      edges.add(pair)
    }
  }
  assert.equal(original.size, 20)
  let added = 0, serving = 0, interchanges = 0
  for (const name of names) {
    const station = stations[name]
    const membership = lines.filter(line => line.stops.includes(name))
    const active = membership.filter(line => !line.planned)
    assert.equal(station.interchange, active.length > 1, 'Incorrect interchange marker for ' + name)
    assert(membership.length, 'Unused station ' + name)
    assert.deepEqual(station.lines, membership.map(line => line.id), 'Incorrect lines at ' + name)
    assert.equal(station.added, !original.has(name), 'Incorrect provenance for ' + name)
    if (station.added) added++
    if (active.length) serving++
    if (active.length > 1) interchanges++
  }
  assert.equal(added, 100)
  assert.equal(serving, 115)
  assert.equal(interchanges, 45)
  console.log('Network OK: 20 lines, 20 original + 100 added stations, 115 in service, 45 interchanges')
}

function checkPoints(points, distance) {
  for (const [i, [name, x, y]] of points.entries()) {
    assert(Number.isFinite(x) && Number.isFinite(y), 'Invalid coordinates for ' + name)
    assert(x >= 15 && x <= 1585 && y >= 15 && y <= 1005, 'Off-plate marker ' + name)
    for (const [other, a, b] of points.slice(0, i)) {
      assert(Math.hypot(a-x, b-y) >= distance, 'Overlapping markers ' + name + ' / ' + other)
    }
  }
}

function checkGeometry() {
  checkPoints(names.map(n => [n, stations[n].x, stations[n].y]), 28)
  checkPoints(names.map(n => {
    const point = diagram.point(n)
    assert.equal(point?.length, 2, 'No schematic position for ' + n)
    return [n, ...point]
  }), 30)
  assert.equal(places.length, 21)
  assert.equal(new Set(places.map(p => p.name)).size, places.length)
  checkPoints(places.map(p => [p.name, p.x, p.y]), 30)
  for (const [i, p] of places.entries()) {
    assert.equal(p.id, i)
    assert(symbols[p.key], 'No icon for ' + p.name)
    assert(stations[p.stop]?.lines.some(id => id !== 20), 'No operational station for ' + p.name)
    assert(p.name && p.type && p.text, 'Incomplete place ' + i)
    if (i < world.places.length) {
      const [name, x, y] = world.places[i]
      assert.equal(p.name, name, 'Original destination order')
      assert(Math.hypot(p.x - x*16, p.y - y*10.2) < 25, 'Original destination moved: ' + name)
    }
  }

  const schematic = diagram(rail)
  const map = geo.places(places, 2, true, null)
  const overlay = geo.tracks(0, null, '', 3, true)
  for (const drawing of [schematic, map, overlay, geo.base(3, true, false)]) {
    assert.doesNotMatch(drawing, /NaN|Infinity|undefined/, 'Invalid SVG content')
  }
  assert.deepEqual([...map.matchAll(/data-place="(\d+)"/g)].map(m => +m[1]).sort((a,b) => a-b),
    places.map(p => p.id), 'Missing place marker')
  const serving = names.filter(n => stations[n].lines.some(id => id !== 20))
  const facilities = window.NijiPOI.index(places.length, serving, stations)
  assert.equal(facilities.length, 143)
  for (const p of facilities) assert(p.name && p.type && serving.includes(p.stop))
  for (const [zoom, total] of [[2.8,72],[4.2,143],[6,143]]) {
    const layer = geo.places(places, zoom, true, null)
    const ids = [...layer.matchAll(/data-place="(\d+)"/g)].map(m => +m[1])
    assert.deepEqual(ids.sort((a,b) => a-b), places.concat(facilities.slice(0,total)).map(p => p.id), 'Missing facility at zoom ' + zoom)
  }
  for (const drawing of [schematic, overlay]) {
    const markers = [...drawing.matchAll(/data-station="([^"]+)"/g)].map(m => m[1])
    assert.deepEqual(new Set(markers), new Set(names), 'Missing or unknown station marker')
  }

  // Each SVG trace joins consecutive schematic stops. Wide transfer platforms
  // at the two main interchanges deliberately use horizontally offset tracks.
  const traces = [...schematic.matchAll(/<path\b[^>]*\bdata-trace="(\d+)"[^>]*>/g)]
  for (const {id, stops, planned} of lines) {
    const segments = traces.filter(m => +m[1] === id)
    assert.equal(segments.length, stops.length - 1, 'Trace count for line ' + id)
    for (const [i, [path]] of segments.entries()) {
      assert.equal(path.includes('stroke-dasharray='), planned, 'Line style for ' + id)
      const d = path.match(/\bd="([^"]+)"/)?.[1]
      const coords = d?.match(/-?\d+(?:\.\d+)?/g)?.map(Number)
      assert(coords?.length >= 4 && coords.length % 2 === 0, 'Invalid track on ' + id)
      for (const [stop, [x, y]] of [[stops[i], coords], [stops[i+1], coords.slice(-2)]]) {
        const [sx, sy] = diagram.point(stop)
        const allowance = stop === '中区' ? 27 : stop === '虹滨站' ? 25 : 0
        assert(y === sy && Math.abs(x - sx) <= allowance, 'Disconnected track on line ' + id + ' at ' + stop)
      }
    }
  }
  console.log('Geometry OK: 21 destinations, all 120 station coordinates and every schematic track')
}

function adjacent(line, a, b) {
  return line.stops.some((s, i, stops) => s === a && (stops[i-1] === b || stops[i+1] === b))
}

function checkRouting() {
  // Independent Floyd-Warshall oracle over station/line pairs. With fewer than
  // 1000 vertices a single extra unit can break ties in favour of fewer changes.
  const vertices = lines.filter(l => !l.planned).flatMap(l =>
    [...new Set(l.stops)].map(name => [l, name]))
  assert(vertices.length < 1000)
  const ride = 1000, change = 3 * ride + 1
  const distance = vertices.map(([line, a]) => vertices.map(([other, b]) => {
    if (a === b) return line === other ? 0 : change
    return line === other && adjacent(line, a, b) ? ride : Infinity
  }))
  for (let k=0; k<vertices.length; k++) {
    for (const row of distance) {
      if (!Number.isFinite(row[k])) continue
      for (let j=0; j<vertices.length; j++) row[j] = Math.min(row[j], row[k] + distance[k][j])
    }
  }

  const platforms = new Map(names.map(name => [
    name, vertices.flatMap(([, n], i) => name === n ? [i] : [])
  ]))
  for (const [a, starts] of platforms) {
    for (const [b, ends] of platforms) {
      const label = a + ' → ' + b
      const result = plan(a, b)
      if (!starts.length || !ends.length) {
        assert.equal(result, null, 'Used a planned station: ' + label)
        continue
      }
      const min = Math.min(...starts.flatMap(i => ends.map(j => distance[i][j])))
      assert(Number.isFinite(min), 'Unreachable: ' + label)
      assert(result, 'Missing trip: ' + label)
      assert.equal(result.count * ride + result.transfers * change, min, 'Trip cost: ' + label)
      assert.equal(result.transfers, Math.max(0, result.legs.length - 1), label)
      let cursor = a, count = 0
      for (const leg of result.legs) {
        const line = lines[leg.line-1]
        assert(line && !line.planned && leg.stops.length >= 2, 'Invalid leg: ' + label)
        assert.equal(leg.stops[0], cursor, 'Disconnected transfer: ' + label)
        for (const station of leg.stops.slice(1)) {
          assert(adjacent(line, cursor, station), 'Skipped station: ' + label)
          cursor = station
          count++
        }
      }
      assert.equal(cursor, b, 'Wrong destination: ' + label)
      assert.equal(result.count, count, 'Incorrect stop count: ' + label)
    }
  }
  assert.equal(plan('toString', '机场'), null)
  assert.equal(plan('虹滨站', null), null)
  console.log('Routing OK: ' + names.length**2 + ' ordered origin/destination pairs')
}

function checkCast() {
  const people = require('../site/people.json')
  const serving = names.filter(n => stations[n].lines.some(id => id !== 20))
  const facilities = window.NijiPOI.index(places.length, serving, stations)
  const cast = window.NijiCast.create(people, places.concat(facilities))
  assert.equal(new Set(people.map(p => p.id)).size, 8)
  assert.equal(cast.find('asagao').level, null)
  const visits = cast.entries.flatMap(p => p.visits)
  assert.equal(visits.length, 30)
  for (const p of cast.entries) {
    assert(p.visits.length && p.chapters.length && p.ties.length)
    assert.equal(new Set(p.visits.map(v => v.point.id)).size, p.visits.length)
    for (const v of p.visits) {
      assert(v.title && v.text && v.point.name === v.place)
      assert.equal(Boolean(v.sample), v.kind === '取景')
      assert(serving.includes(v.point.stop))
      if (v.place === '琴房') assert.equal(v.point.stop, '虹滨高中')
      assert(cast.related(v.point).includes('data-cast="' + p.id + '"'))
      assert(cast.sidebar(p, v.i).includes(v.title))
    }
    assert.doesNotMatch(window.NijiCast.profile(p), /undefined|NaN|null/)
  }
  assert.deepEqual(visits.filter(v => v.kind === '住处附近').map(v => [v.p.id, v.point.stop]),
    [['amazora','春日桥'], ['rina','千石路']])
  for (const member of [null, ...cast.entries]) {
    const count = member ? member.visits.length : people.length
    const svg = cast.paint(member, -1, {x:800,y:510,z:1}, 1, 1600, 1020, true)
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/)
    assert.equal([...svg.matchAll(/class="cast-pin"/g)].length, count)
  }
  console.log('Cast OK: 8 profiles with ' + visits.length + ' mapped stories')
}

checkNetwork()
checkGeometry()
checkCast()
checkRouting()
