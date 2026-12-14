#!/usr/bin/env python3
"""Ensures the Career English wiring exists in the three shared files.

main.js, index.html and sw.js are edited by several agents at once, and a commit authored from a
stale working copy silently drops whatever was added to them since. This script is idempotent: it
adds the career route, tab, header title, precache entries and build stamp only where they are
missing, so it can be run after any rebuild to repair the wiring without touching anything else.

Run: python3 tools/wire-career.py [--stamp YYYYMMDDHHMM]
"""
import re, sys

STAMP = None
if '--stamp' in sys.argv:
    STAMP = sys.argv[sys.argv.index('--stamp') + 1]

UNITS = ''.join(f"  'content/units/ci{i:02d}.json',\n" for i in range(1, 19))
UNITS += ''.join(f"  'content/units/sv{i:02d}.json',\n" for i in range(1, 13))
UNITS += ''.join(f"  'content/units/cs{i:02d}.json',\n" for i in range(1, 14))
UNITS += ''.join(f"  'content/units/cc{i:02d}.json',\n" for i in range(1, 19))
CAREER_ASSETS = (
    "  'content/career/index.json',\n"
    "  'content/career/scenes.json',\n"
    "  'content/career/exam.json',\n"
    "  'src/career.js',\n"
    "  'src/scene-view.js',\n"
    "  'src/screens/career.js',\n"
)

def read(p):
    return open(p, encoding='utf-8').read()

def write(p, s):
    open(p, 'w', encoding='utf-8').write(s)

# --- main.js -----------------------------------------------------------------------------
s = read('src/main.js')
if 'careerRoute' not in s:
    s = s.replace("import { reviewScreen } from './screens/review.js';",
                  "import { reviewScreen } from './screens/review.js';\n"
                  "import { careerRoute } from './screens/career.js';")
    s = s.replace("    case 'review': return reviewScreen(ctx);",
                  "    case 'review': return reviewScreen(ctx);\n"
                  "    case 'career': return careerRoute(ctx, rest);")
    s = s.replace("  if (head === 'unit') return 'learn';",
                  "  if (head === 'unit') return 'learn';\n"
                  "  if (head === 'career') return 'learn';")
    s = s.replace("""    account: ['حسابي', 'الإعدادات']
  };""", """    account: ['حسابي', 'الإعدادات'],
    career: ['إنجليزي الشغل', 'الشغل بالإنجليزي']
  };""")
    s = s.replace("root.appendChild(header(route.head === 'report' ? 'report' : active));",
                  "root.appendChild(header(route.head === 'report' ? 'report' : route.head === 'career' ? 'career' : active));")
if STAMP:
    s = re.sub(r"const BUILD = '\d+';", f"const BUILD = '{STAMP}';", s)
write('src/main.js', s)

# --- sw.js ------------------------------------------------------------------------------
s = read('sw.js')
if 'content/career/index.json' not in s:
    s = s.replace("  'content/checkpoints.json',\n",
                  "  'content/checkpoints.json',\n" + CAREER_ASSETS)
missing_units = [u for u in UNITS.splitlines() if u.strip() and u.strip() not in s]
if missing_units:
    s = s.replace("  'src/main.js',\n", "  'src/main.js',\n" + '\n'.join(missing_units) + '\n')
if STAMP:
    s = re.sub(r"const VERSION = '[^']+';", f"const VERSION = 'b90-{STAMP}';", s)
write('sw.js', s)

# --- index.html -------------------------------------------------------------------------
if STAMP:
    s = read('index.html')
    s = re.sub(r'src/main\.js\?v=\d+', f'src/main.js?v={STAMP}', s)
    write('index.html', s)

print('wired', STAMP or '')
