/* The scoring has to say which word was missed, not just "wrong". */
const { score, band } = await import('../src/speech.js');

const checks = [];
const eq = (name, got, want) => checks.push([name, JSON.stringify(got) === JSON.stringify(want), got, want]);

eq('a perfect repetition scores 100', score('hello my name is omar', 'Hello, my name is Omar.').value, 100);
eq('a missed word is named', score('hello my name omar', 'Hello, my name is Omar.').missed, ['is']);
eq('a missed word still scores high', score('hello my name omar', 'Hello, my name is Omar.').value >= 75, true);
eq('a different sentence scores low', score('goodbye see you tomorrow', 'Hello, my name is Omar.').value < 20, true);
eq('empty speech scores zero', score('', 'Hello there.').value, 0);
eq('punctuation does not matter', score('Hello, my name is Omar', 'Hello my name is Omar!').value, 100);
eq('one word off is called out, not failed', band(81).tone, 'good');
eq('half the sentence is a warning', band(60).tone, 'warn');
eq('nothing recognised is a fail', band(10).tone, 'bad');

let bad = 0;
for (const [name, ok, got, want] of checks) {
  if (!ok) { bad++; console.log('FAIL', name, '| got', JSON.stringify(got), '| want', JSON.stringify(want)); }
  else console.log('ok  ', name);
}
console.log(bad ? `\n${bad} failing` : `\nall ${checks.length} speech checks pass`);
process.exit(bad ? 1 : 0);
