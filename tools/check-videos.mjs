/* Automated checks for the video lessons: schema, clip coverage, answer keys, variants, size,
   stage coverage, English error sweep, and objectives that actually exist in the unit.
   Run from the repo root: node tools/check-videos.mjs   (exit 1 = fix before shipping) */
import fs from 'fs';
const idx = JSON.parse(fs.readFileSync('content/audio-index.json','utf8'));
const F = new Set(idx.files.f), M = new Set(idx.files.m);
function norm(t){return String(t||'').toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();}
function fnv(t){let h=0x811c9dc5;const b=new TextEncoder().encode(t);for(let i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,0x01000193)>>>0;}return ('0000000'+h.toString(16)).slice(-8);}
const BAD_EN=[/I am agree/i,/\binformations\b/i,/\badvices\b/i,/he don't/i,/more better/i,/didn't went/i,/\bpeoples\b/i,/explain me/i,/discuss about/i,/depends of/i,/married with/i,/in the same time/i,/I am boring/i,/since \d+ years/i,/\bchildrens\b/i,/I have went/i];
const units = Object.fromEntries(fs.readdirSync('content/units').map(f=>[f.replace('.json',''),JSON.parse(fs.readFileSync('content/units/'+f,'utf8'))]));
let fail=0; const lineUse={};
for(const file of fs.readdirSync('content/videos').filter(f=>f.endsWith('.json') && f !== 'index.json')){
  const v=JSON.parse(fs.readFileSync('content/videos/'+file,'utf8'));
  const probs=[]; let lines=0, clip=0, cps=0, texts=0, spoken=0, speaks=0; const scenes=v.scenes.length;
  const unit=units[v.unitId];
  if(!unit) probs.push('unit not found '+v.unitId);
  else {
    const unitObj=new Set(unit.learningObjectives.map(o=>o.id));
    (v.objectives||[]).forEach(o=>{ if(!unitObj.has(o)) probs.push('objective not in unit: '+o); });
  }
  const stages=new Set();
  v.scenes.forEach((s)=>{
    stages.add(s.stage);
    if(!['classroom','shop','office','home','street','hospital','airport','restaurant'].includes(s.background)) probs.push(`scene ${s.sceneId}: unknown background ${s.background}`);
    if(!s.alt) probs.push(`scene ${s.sceneId}: no alt text`);
    (s.cast||[]).forEach(c=>{ if(!(v.cast||[]).some(x=>x.id===c)) probs.push(`scene ${s.sceneId}: cast ${c} not declared`); });
    (s.beats||[]).forEach((b,j)=>{
      const at=`${s.sceneId}.${j}`;
      if(b.type==='line'){
        lines++;
        { const key=norm(b.en); lineUse[key]=lineUse[key]||[]; if(!lineUse[key].includes(v.videoId)) lineUse[key].push(v.videoId); }
        /* spoken length comes from the shipped envelope (40 ms per digit), never from a manifest */
        if(typeof b.env==='string' && b.env.length) spoken += b.env.length * 0.04;
        else probs.push(`${at}: line without an envelope`);
        const h=fnv(norm(b.en));
        const ok=F.has(h) && M.has(h);
        if(ok) clip++; else probs.push(`${at}: line has NO clip -> ${b.en}`);
        /* the index can say yes while the file is gone (a bad merge, a lost asset): the player would
           then fall back to the device voice silently, so the file itself is checked too */
        if(ok){
          for(const v of ['f','m']){
            const file=`assets/a/${v}/${h}.mp3`;
            if(!fs.existsSync(file)) probs.push(`${at}: clip listed in the index but missing on disk -> ${file}`);
          }
        }
        if(!b.ar) probs.push(`${at}: line without Arabic gloss`);
        if(!(s.cast||[]).includes(b.speaker)) probs.push(`${at}: speaker ${b.speaker} not on stage`);
        const max = v.level==='A1'?9:v.level==='A2'?12:v.level==='B1'?16:22;
        if(String(b.en).split(' ').length > max) probs.push(`${at}: line too long for ${v.level}: ${b.en}`);
        BAD_EN.forEach(re=>{ if(re.test(b.en)) probs.push(`${at}: error pattern in "${b.en}"`); });
      }
      if(b.type==='text'){ texts++; if(!b.ar) probs.push(`${at}: text beat without Arabic`); if(String(b.ar).length>120) probs.push(`${at}: text beat too long (${b.ar.length})`); }
      if(b.type==='checkpoint'){
        cps++;
        if(!b.checkpointId) probs.push(`${at}: checkpoint without id`);
        if(!b.correctAnswers||!b.correctAnswers.length) probs.push(`${at}: no correct answer`);
        if(!b.masteryTargets||!b.masteryTargets.length) probs.push(`${at}: no mastery target`);
        if(!['production','recognition'].includes(b.evidence)) probs.push(`${at}: bad evidence`);
        if(!b.feedback||!b.feedback.correct) probs.push(`${at}: no correct feedback`);
        if(!b.hints||!b.hints.length) probs.push(`${at}: no hint`);
        if(b.audioPrompt && !F.has(fnv(norm(b.audioPrompt)))) probs.push(`${at}: audioPrompt has no clip`);
        /* Speaking practice. A `speak` block is the model line the learner records over, so it has to
           be the sentence this checkpoint already asks for, spoken by the person he is answering, in
           a voice that actually has the clip on disk. Without this a rollout ships silent models:
           the block falls back to the device voice and nothing says so. */
        if(b.speak){
          speaks++;
          const sp=b.speak;
          if(b.evidence!=='production') probs.push(`${at}: speak on a ${b.evidence} item (only production)`);
          if(!sp.model) probs.push(`${at}: speak without a model`);
          if(!['f','m'].includes(sp.voice)) probs.push(`${at}: speak voice must be f or m, not ${sp.voice}`);
          const who=(v.cast||[]).find(x=>x.id===sp.speaker);
          if(!who) probs.push(`${at}: speak speaker ${sp.speaker} is not in the lesson cast`);
          else if(!(s.cast||[]).includes(sp.speaker)) probs.push(`${at}: speak speaker ${sp.speaker} is not on stage in ${s.sceneId}`);
          else if((who.voice||'f')!==sp.voice) probs.push(`${at}: speak voice ${sp.voice} is not ${sp.speaker}'s voice ${who.voice||'f'}`);
          if(sp.model!==(b.correctAnswers||[])[0]) probs.push(`${at}: speak model is not the checkpoint answer -> ${sp.model}`);
          const sh=fnv(norm(sp.model));
          const set=sp.voice==='m'?M:F;
          if(!set.has(sh)) probs.push(`${at}: speak model has NO clip in voice ${sp.voice} -> ${sp.model}`);
          else if(!fs.existsSync(`assets/a/${sp.voice}/${sh}.mp3`)) probs.push(`${at}: speak clip listed in the index but missing on disk -> assets/a/${sp.voice}/${sh}.mp3`);
        }
        if(Array.isArray(b.options)&&b.options.length){ if(!b.options.includes(b.correctAnswers[0])) probs.push(`${at}: correct answer not among options`); }
        else { if(!b.acceptedVariants||!b.acceptedVariants.length) probs.push(`${at}: typed item without accepted variants`); }
      }
    });
  });
  /* Branches: any number of options, each one leading to its own consequence scene. The player
     skips every consequence the learner did not choose, which only works if every goto resolves
     to a real scene id and no option is left without one. */
  const sceneIds = new Set((v.scenes||[]).map(s=>s.sceneId).filter(Boolean));
  const gotoUsed = new Map();
  (v.scenes||[]).forEach(sc=>(sc.beats||[]).forEach(b=>{
    if(b.type!=='branch') return;
    const opts = b.options||[];
    if(opts.length < 2) probs.push(`${b.branchId||'branch'}: fewer than two options`);
    opts.forEach((o,i)=>{
      if(!o.goto) probs.push(`${b.branchId||'branch'} option ${i+1}: no goto`);
      else if(!sceneIds.has(o.goto)) probs.push(`${b.branchId||'branch'} option ${i+1}: goto "${o.goto}" is not a scene in this lesson`);
      else gotoUsed.set(o.goto, (gotoUsed.get(o.goto)||0)+1);
      if(!o.why) probs.push(`${b.branchId||'branch'} option ${i+1}: no reason`);
    });
  }));
  const all=(v.scenes||[]).flatMap(s=>(s.beats||[]));
  const rec = all.filter(b=>b.type==='checkpoint'&&b.evidence==='recognition').length;
  const prod = all.filter(b=>b.type==='checkpoint'&&b.evidence==='production').length;
  if(rec>1) probs.push(`too many recognition checkpoints: ${rec}`);
  if(prod<1) probs.push('no production checkpoint');
  /* two per lesson at most: the first production item and the transfer one. A third would nag him
     in every scene and push the card past the fold on a phone. */
  if(speaks>2) probs.push(`too many speak blocks: ${speaks} (max two)`);
  /* warnings, not failures: a sentence reused across many lessons, and a sentence that is both a
     spoken line and a checkpoint answer inside the same lesson */
  const warnLocal=[];
  const ownLines=new Set(v.scenes.flatMap(sc=>(sc.beats||[]).filter(b=>b.type==='line').map(b=>norm(b.en))));
  v.scenes.forEach(sc=>(sc.beats||[]).forEach(b=>{
    if(b.type!=='checkpoint') return;
    (b.correctAnswers||[]).forEach(a=>{ if(ownLines.has(norm(a)) && !b.transfer) warnLocal.push(`taught twice in one lesson: "${a}" is a spoken line and a checkpoint answer`); });
  }));
  const spokenS = Math.round(spoken*10)/10;
  if(Number(v.estimatedSeconds) && spokenS > Number(v.estimatedSeconds)) probs.push(`spoken ${spokenS}s exceeds estimatedSeconds ${v.estimatedSeconds}`);
  const size = fs.statSync('content/videos/'+file).size;
  if(size > 24576) probs.push(`file too big: ${size} bytes`);
  [1,3,4,5,6,7].forEach(n=>{ if(!stages.has(n)) probs.push('missing stage '+n); });
  console.log(`${v.videoId} ${v.level} scenes=${scenes} lines=${lines} clips=${clip}/${lines} text=${texts} cps=${cps} (prod ${prod}, rec ${rec}) speak=${speaks} size=${size}B spoken=${spokenS}s est=${v.estimatedSeconds}s`);
  if(probs.length){ fail++; probs.forEach(p=>console.log('   ! '+p)); } else console.log('   ok');
  warnLocal.forEach(w=>console.log('   ~ '+w));
}
const reused=Object.entries(lineUse).filter(([,ids])=>ids.length>3);
reused.forEach(([line,ids])=>console.log(`   ~ reused in ${ids.length} lessons: "${line}" -> ${ids.join(', ')}`));
console.log(`warnings: ${reused.length} reuse across lessons (a sentence taught twice in one lesson is printed per lesson)`);
process.exit(fail?1:0);
