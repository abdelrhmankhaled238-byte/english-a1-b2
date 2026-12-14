/* Speaking practice inside a lesson: record your own voice, hear it next to the model line.
   Everything here runs on the device. The recording never leaves it, nothing is uploaded, and
   the lesson works the same with the network off: record, playback and comparison are local.
   Pronunciation scoring would need a server, so it is not part of this module; when it exists it
   slots in beside the comparison and its absence must never block the beat. */

const MIME_CANDIDATES = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];

export function micSupport() {
  if (typeof window === 'undefined') return { ok: false, reason: 'no-window' };
  if (!window.isSecureContext) return { ok: false, reason: 'insecure' };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return { ok: false, reason: 'no-getusermedia' };
  if (typeof window.MediaRecorder === 'undefined') return { ok: false, reason: 'no-recorder' };
  return { ok: true, reason: null };
}

function pickMime() {
  if (typeof window.MediaRecorder === 'undefined') return '';
  const list = MIME_CANDIDATES.filter((m) => {
    try { return window.MediaRecorder.isTypeSupported(m); } catch { return false; }
  });
  return list[0] || '';
}

function secondsLabel(ms) {
  return `${(ms / 1000).toFixed(1)} ث`;
}

/* Builds the speaking block inside a checkpoint card.
   opts: { model, voice, introSeen, onSpoke, onIntroSeen, ctx }
   Returns { destroy } so the player can stop the mic and free the blob when the beat moves on. */
export function mountSpeaking(host, opts) {
  const { model = '', voice = 'f', el, icon } = opts;
  const support = micSupport();
  let stream = null;
  let recorder = null;
  let chunks = [];
  let blobUrl = null;
  let recording = false;
  let startedAt = 0;
  let timerId = null;
  let destroyed = false;

  /* The intro sheet is the one state that needs more room than the checkpoint card has: it carries a
     heading, a line of copy and two buttons on top of the prompt and the answer. The frame grows for
     it and shrinks back the moment the sheet closes, so the ordinary card keeps its measured 380. */
  const frameEl = host.closest ? host.closest('.vid-frame') : null;
  const closeSheet = () => { if (frameEl) frameEl.classList.remove('is-sheet-open'); };

  const wrap = el('div', { class: 'speak-block' });
  const head = el('p', { class: 'speak-head', text: 'اتكلم بصوتك' });
  const note = el('p', { class: 'speak-note', text: 'التسجيل بيفضل على جهازك، ومش بيتبعت لأي حاجة.' });
  const row = el('div', { class: 'speak-row' });
  const status = el('p', { class: 'speak-status' });
  const compare = el('div', { class: 'speak-compare is-hidden' });
  wrap.appendChild(head);
  wrap.appendChild(note);
  wrap.appendChild(row);
  wrap.appendChild(status);
  wrap.appendChild(compare);
  host.appendChild(wrap);

  if (!support.ok) {
    head.textContent = 'اللي فات ده بيمشي من غير ميكروفون';
    note.textContent = 'المتصفح ده مش بيسمح بالتسجيل هنا. تقدر تكمّل الدرس وتسمع الجملة الأصلية عادي.';
    row.classList.add('is-hidden');
    return { destroy() {} };
  }

  const playModel = () => {
    if (opts.onPlayModel) opts.onPlayModel();
  };

  const playMine = () => {
    if (!blobUrl) return;
    const audio = new Audio(blobUrl);
    audio.play().catch(() => {});
  };

  const renderRecorded = (ms) => {
    compare.classList.remove('is-hidden');
    /* The comparison is the tallest state the card has: two listen buttons and «سجّل تاني» on top of
       everything else. The frame grows for it, and drops back when he records again. */
    if (frameEl) frameEl.classList.add('is-compare-open');
    compare.textContent = '';
    compare.appendChild(el('p', { class: 'speak-head', text: `سمعت نفسك (${secondsLabel(ms)}) جانب الجملة` }));
    const grid = el('div', { class: 'speak-row' });
    grid.appendChild(el('button', { class: 'btn btn-block', onclick: playModel }, [icon ? icon('speaker') : null, ' الجملة الأصلية']));
    grid.appendChild(el('button', { class: 'btn btn-block', onclick: playMine }, [icon ? icon('speaker') : null, ' صوتك']));
    compare.appendChild(grid);
    compare.appendChild(el('button', { class: 'btn btn-ghost btn-block', onclick: () => {
      compare.classList.add('is-hidden');
      if (frameEl) frameEl.classList.remove('is-compare-open');
      start();
    } }, ['سجّل تاني']));
  };

  const stopTracks = () => {
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  };

  const finish = () => {
    recording = false;
    if (timerId) { clearTimeout(timerId); timerId = null; }
    const ms = Date.now() - startedAt;
    stopTracks();
    if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch {} }
    if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
    const blob = new Blob(chunks, { type: chunks[0]?.type || pickMime() || 'audio/webm' });
    chunks = [];
    if (!blob.size) {
      status.textContent = 'مفيش صوت اتسجل. جرّب تاني.';
      renderRow();
      return;
    }
    blobUrl = URL.createObjectURL(blob);
    row.classList.remove('is-hidden');
    row.textContent = '';
    row.appendChild(el('button', { class: 'btn btn-block', onclick: start }, ['سجّل تاني']));
    status.textContent = 'اتسجلت. اسمعها جانب الجملة الأصلية.';
    renderRecorded(ms);
    if (opts.onSpoke) opts.onSpoke(ms);
  };

  const renderRow = () => {
    row.textContent = '';
    row.classList.remove('is-hidden');
    row.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: ask }, ['سجّل صوتك']));
  };

  const start = async () => {
    if (destroyed) return;
    status.textContent = '';
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (err) {
      const name = (err && err.name) || '';
      status.textContent = name === 'NotAllowedError'
        ? 'الميكروفون مش مسموح. تقدر تكمّل الدرس عادي وتسمع الجملة الأصلية.'
        : 'مش لاقي ميكروفون. تقدر تكمّل الدرس عادي.';
      renderRow();
      return;
    }
    if (destroyed) { stopTracks(); return; }
    const mime = pickMime();
    try {
      recorder = mime ? new window.MediaRecorder(stream, { mimeType: mime }) : new window.MediaRecorder(stream);
    } catch {
      recorder = new window.MediaRecorder(stream);
    }
    chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = finish;
    recorder.start();
    recording = true;
    startedAt = Date.now();
    row.classList.remove('is-hidden');
    row.textContent = '';
    row.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => { if (recorder && recorder.state !== 'inactive') recorder.stop(); } }, ['وقّف التسجيل']));
    status.textContent = 'بتسجل… اتكلم بصوت عادي.';
    timerId = setTimeout(() => { if (recording && recorder && recorder.state !== 'inactive') recorder.stop(); }, 15000);
  };

  const ask = () => {
    if (opts.introSeen) { start(); return; }
    row.classList.add('is-hidden');
    /* The sheet says the same thing the block says, so the block's own copy steps aside while it
       is open instead of stacking a second copy into a card that has to fit a phone screen. */
    head.classList.add('is-hidden');
    note.classList.add('is-hidden');
    if (frameEl) frameEl.classList.add('is-sheet-open');
    const sheet = el('div', { class: 'speak-sheet' });
    /* One short line, not a paragraph: the sheet opens inside the checkpoint card, and the card has
       to keep «تمام، سجّل» and «مش دلوقتي» inside a 380 px frame on a 390x844 phone. The long form
       stays in the block's own note, which is hidden while the sheet is open. */
    sheet.appendChild(el('p', { class: 'speak-head', text: 'هنسجل صوتك هنا' }));
    sheet.appendChild(el('p', { class: 'speak-note', text: 'التسجيل بيفضل على جهازك. مش بنبعته لأي حاجة، وتقدر تقفله في أي وقت.' }));
    const sheetRow = el('div', { class: 'speak-row' });
    sheetRow.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => {
      if (opts.onIntroSeen) opts.onIntroSeen();
      sheet.remove();
      closeSheet();
      head.classList.remove('is-hidden');
      note.classList.remove('is-hidden');
      row.classList.remove('is-hidden');
      start();
    } }, ['تمام، سجّل']));
    sheetRow.appendChild(el('button', { class: 'btn btn-ghost btn-block', onclick: () => {
      sheet.remove();
      closeSheet();
      head.classList.remove('is-hidden');
      note.classList.remove('is-hidden');
      renderRow();
    } }, ['مش دلوقتي']));
    sheet.appendChild(sheetRow);
    wrap.appendChild(sheet);
  };

  renderRow();

  return {
    node: wrap,
    destroy() {
      destroyed = true;
      /* The frame is taller while the intro sheet is open; a beat change must not leave it that way. */
      if (frameEl) { frameEl.classList.remove('is-sheet-open'); frameEl.classList.remove('is-compare-open'); }
      if (timerId) clearTimeout(timerId);
      recording = false;
      stopTracks();
      if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch {} }
      if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
    }
  };
}
