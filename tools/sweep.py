"""Regression sweep: every route the app can open, on a phone viewport, with a console error and an
empty-screen check per route. Run against the local server:
  python3 -m http.server 8100   (from the repo root)
  python3 tools/sweep.py 9228
Exits non-zero when a route draws nothing or logs an error."""
import sys, time, json
sys.path.insert(0, '/tmp/cdp')
from ws import WS, page_ws, js

BASE = 'http://localhost:8100/index.html'
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 9228

ROUTES = [
    '#/today', '#/learn', '#/learn/1', '#/learn/6', '#/learn/12', '#/drill', '#/progress',
    '#/account', '#/notebook', '#/words', '#/level', '#/real', '#/stories', '#/scenes', '#/songs',
    '#/sessions', '#/session/words/w1d1', '#/session/exercise/w2d3', '#/session/listen/w3d2',
    '#/session/speak/w4d1', '#/session/review', '#/session/mistakes', '#/chant/w1d1', '#/reading/1', '#/writing/1', '#/order/1',
    '#/sounds/1', '#/weektest/1', '#/weektest/12', '#/checkpoint/cp-a2', '#/checkpoint/cp-b1', '#/checkpoint/final-b2', '#/scenarios', '#/missions',
    '#/day/w1d1', '#/day/w4d3', '#/day/w9d7', '#/unit/w1u1', '#/unit/w4u4', '#/unit/w9u7',
    '#/unit/w10u1', '#/unit/w12u1', '#/onb'
]

SEED = """(async () => {
  const m = await import('./src/store.js');
  const st = m.blankState();
  st.onb = { goal: 'daily', mins: 15, weak: ['grammar'], when: 'night', done: true };
  st.voice = 'f'; st.xp = 130; st.pos = { day: 22, task: 0 };
  st.weekTests = { w1: { best: 82 }, w2: { best: 85 }, w3: { best: 80 } };
  localStorage.setItem('b2state.v1', JSON.stringify(st));
  return 'seeded';
})()"""

ws = WS(page_ws(PORT))
ws.call('Page.enable')
ws.call('Runtime.enable')
ws.call('Log.enable')
ws.call('Emulation.setDeviceMetricsOverride', width=390, height=844, deviceScaleFactor=2, mobile=True)

# collect console errors and page exceptions for the whole run
errors = []
def drain():
    # events arrive between calls; read whatever is queued without blocking
    ws.s.settimeout(0.05)
    try:
        while True:
            msg = json.loads(ws.recv_msg())
            method = msg.get('method')
            if method == 'Runtime.exceptionThrown':
                errors.append('exception: ' + str(msg['params'].get('exceptionDetails', {}).get('text'))[:160])
            elif method == 'Log.entryAdded':
                e = msg['params']['entry']
                if e.get('level') == 'error':
                    errors.append('log: ' + str(e.get('text'))[:160])
            elif method == 'Runtime.consoleAPICalled':
                if msg['params'].get('type') == 'error':
                    args = ' '.join(str(a.get('value', a.get('description', '')))[:80] for a in msg['params'].get('args', []))
                    errors.append('console: ' + args[:160])
    except Exception:
        pass
    finally:
        ws.s.settimeout(30)

ws.call('Page.navigate', url=BASE)
time.sleep(3)
js(ws, SEED)
ws.call('Page.reload')
time.sleep(3.5)
drain()

bad = []
for route in ROUTES:
    before = len(errors)
    js(ws, "(()=>{location.hash=%s; return 1})()" % json.dumps(route))
    time.sleep(1.4)
    drain()
    state = js(ws, """(()=>{const m=document.querySelector('.main'); const t=m?m.innerText.trim():'';
      return JSON.stringify({len:t.length, head:t.split('\\n').filter(Boolean).slice(0,2).join(' / ').slice(0,70)})})()""")
    try:
        s = json.loads(state or '{}')
    except Exception:
        s = {}
    new_errors = errors[before:]
    flag = ''
    if not s.get('len'):
        flag += ' EMPTY'
    if new_errors:
        flag += ' ERROR'
    print('%-22s %-5s %s' % (route, s.get('len', 0), (s.get('head') or '') + flag))
    if flag:
        bad.append((route, s.get('head'), new_errors))

print('\nroutes checked:', len(ROUTES), '| problems:', len(bad))
for route, head, errs in bad:
    print(' ', route, '|', head, '|', errs[:2])
sys.exit(1 if bad else 0)
