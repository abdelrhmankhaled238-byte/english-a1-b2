"""Migration check: seed the old app's storage keys, load the app, and confirm the progress survived
into b2state.v1 and that the main screens still draw. Run against the local server:
  python3 -m http.server 8100
  python3 tools/check-migration.py 9228
Exits non-zero if a value is lost or a screen is empty."""
import sys, time, json
sys.path.insert(0, '/tmp/cdp')
from ws import WS, page_ws, js

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 9228
BASE = 'http://localhost:8100/index.html'
DAY = 0  # filled in from the page: today's epoch day

ws = WS(page_ws(PORT))
ws.call('Page.enable')
ws.call('Runtime.enable')
ws.call('Emulation.setDeviceMetricsOverride', width=390, height=844, deviceScaleFactor=2, mobile=True)
ws.call('Page.navigate', url=BASE)
time.sleep(3)

seed = """(() => {
  const DAY = Math.floor(Date.now() / 86400000);
  localStorage.clear();
  // the old app's keys: progress bitmask per day, four srs generations, mistakes rows
  localStorage.setItem('b2prog.v1', JSON.stringify({
    xp: 130,
    days: { '2026-12-11': 40, '2026-12-12': 20 },
    d: { 1: 7, 2: 3 },
    t: { 1: 1 },
    pos: { D: 2, i: 0 },
    wk: ['travel', 'price']
  }));
  localStorage.setItem('b2srs.v1', JSON.stringify({ travel: { e: 250, i: 3, r: 2, l: 0, d: DAY - 1 } }));
  localStorage.setItem('b2srs.v2', JSON.stringify({ price: { e: 230, i: 1, r: 1, l: 0, d: DAY } }));
  localStorage.setItem('b2srs.v3', JSON.stringify({ ticket: { e: 250, i: 5, r: 3, l: 1, d: DAY + 2 } }));
  localStorage.setItem('b2srs.v4', JSON.stringify({ airport: { e: 260, i: 9, r: 4, l: 0, d: DAY + 6 } }));
  localStorage.setItem('b2mis.v1', JSON.stringify({ e: [
    { k: 'grammar', q: 'I ___ to school', o: 'go', i: 1, a: 'go', n: 2, d: DAY - 1, w: 0 }
  ] }));
  return 'seeded';
})()"""
print('seed:', js(ws, seed))
ws.call('Page.reload')
time.sleep(4)

state = js(ws, """(() => {
  const s = JSON.parse(localStorage.getItem('b2state.v1') || '{}');
  const srs = s.srs || {};
  return JSON.stringify({
    xp: s.xp || 0,
    days: Object.keys(s.days || {}).length,
    doneKeys: Object.keys((s.progress || {}).done || {}).length,
    posDay: (s.pos || {}).day,
    srsKeys: Object.keys(srs).length,
    hasTravel: !!srs.travel, hasPrice: !!srs.price, hasTicket: !!srs.ticket, hasAirport: !!srs.airport,
    mistakes: (s.mistakes || []).length,
    firstMistake: (s.mistakes || [])[0] || null,
    oldKeysStillThere: ['b2prog.v1','b2srs.v1','b2srs.v4','b2mis.v1'].filter(k => localStorage.getItem(k)).length
  });
})()""")
print('state after migration:', state)
data = json.loads(state)
problems = []
if data['srsKeys'] < 4: problems.append('fewer than 4 word records survived')
for k in ('hasTravel', 'hasPrice', 'hasTicket', 'hasAirport'):
    if not data[k]: problems.append(k + ' was lost')
if data['days'] < 2: problems.append('day points were lost')
if data['xp'] < 130: problems.append('points were lost (xp %s)' % data['xp'])
if data['doneKeys'] < 2: problems.append('finished-task marks were lost')
if data['posDay'] != 2: problems.append('the position in the plan was lost (day %s)' % data['posDay'])
if data['mistakes'] < 1: problems.append('the mistake row was lost')
if data['firstMistake'] and 'answer' not in data['firstMistake'] and 'a' in data['firstMistake']:
    problems.append('the mistake row was copied, not normalized')

for route in ('#/today', '#/progress', '#/drill', '#/learn/1', '#/unit/w4u1', '#/account'):
    js(ws, "(()=>{location.hash=%s; return 1})()" % json.dumps(route))
    time.sleep(1.3)
    length = js(ws, "((document.querySelector('.main')||{innerText:''}).innerText||'').trim().length")
    print('%-14s %s chars' % (route, length))
    if not length: problems.append(route + ' drew nothing')

print('\nproblems:', problems if problems else 'none')
sys.exit(1 if problems else 0)
