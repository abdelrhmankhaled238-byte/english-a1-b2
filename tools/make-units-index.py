#!/usr/bin/env python3
"""Regenerate src/units.js from content/units/*.json.

The plan screen and the day screen need one cheap list of the curriculum units: id, week, day,
title, the one-sentence communicative objective, minutes and level. Reading 66 JSON files at
runtime would cost 66 requests, so they are baked into a module instead.

Only the curriculum units are indexed (ids like w3u5). The career tracks (cc*, cs*, ci*) carry
their own indexes in content/career/, and a career unit is not a day of the 12-week plan.

Run after adding or editing a unit:  python3 tools/make-units-index.py
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UNITS = os.path.join(ROOT, 'content', 'units')
OUT = os.path.join(ROOT, 'src', 'units.js')

CURRICULUM = re.compile(r'^w(\d+)u(\d+)$')

HELPERS = '''
export const UNITS_BY_WEEK = UNITS.reduce((acc, unit) => {
  (acc[unit.week] = acc[unit.week] || []).push(unit);
  return acc;
}, {});

export const UNITS_BY_DAY = UNITS.reduce((acc, unit) => {
  acc[`w${unit.week}d${unit.day}`] = unit;
  return acc;
}, {});

export function unitsForWeek(week) {
  return (UNITS_BY_WEEK[week] || []).slice();
}

export function unitForDay(week, day) {
  return UNITS_BY_DAY[`w${week}d${day}`] || null;
}

/* What he has done with a unit. 'done' is written when he closes the unit at its review screen;
   a unit he opened and left half way is 'started', which is what lets the plan say «كمّل» instead
   of pretending the unit is untouched. */
export function unitStatus(state, unitId) {
  if (!state) return 'new';
  if ((state.unitDone || {})[unitId]) return 'done';
  const run = (state.unitRuns || {})[unitId];
  if (run && Number(run.answered) > 0) return 'started';
  return 'new';
}

/* How many of the curriculum units he has closed, for the plan's own counter. */
export function unitsDone(state) {
  const done = (state && state.unitDone) || {};
  return UNITS.reduce((sum, unit) => sum + (done[unit.id] ? 1 : 0), 0);
}
'''


def main():
    units = []
    for name in sorted(os.listdir(UNITS)):
        if not name.endswith('.json'):
            continue
        unit_id = name[:-5]
        if not CURRICULUM.match(unit_id):
            continue
        with open(os.path.join(UNITS, name), encoding='utf-8') as fh:
            data = json.load(fh)
        units.append({
            'id': unit_id,
            'week': int(data.get('week') or CURRICULUM.match(unit_id).group(1)),
            'day': int(data.get('day') or CURRICULUM.match(unit_id).group(2)),
            'title': data.get('title', ''),
            'objective': data.get('communicativeObjective', ''),
            'minutes': int(data.get('estimatedMinutes') or 0),
            'level': data.get('level', ''),
        })
    units.sort(key=lambda u: (u['week'], u['day']))
    if not units:
        sys.exit('no curriculum units found in content/units')

    rows = []
    for u in units:
        fields = ', '.join([
            'id: ' + json.dumps(u['id']),
            'week: %d' % u['week'],
            'day: %d' % u['day'],
            'title: ' + json.dumps(u['title'], ensure_ascii=False),
            'objective: ' + json.dumps(u['objective'], ensure_ascii=False),
            'minutes: %d' % u['minutes'],
            'level: ' + json.dumps(u['level']),
        ])
        rows.append('  { %s },' % fields)

    body = '''/* Every unit rebuilt to the lesson standard, in one list so the plan screen and the day
   screen can find them without hard-coding ids. Generated from content/units/*.json by
   tools/make-units-index.py — do not edit by hand; run the generator after adding a unit. */
export const UNITS = [
%s
];
%s''' % ('\n'.join(rows), HELPERS)

    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write(body)
    print('wrote %s with %d units' % (OUT, len(units)))


if __name__ == '__main__':
    main()
