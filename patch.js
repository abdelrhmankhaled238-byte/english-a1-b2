/* Professional pass, 12 Dec 2026.
   Runs on top of the built app: one numeral system, the word's meaning stays hidden
   until the answer is in, and the rating buttons answer the tap he actually makes. */
(function () {
    'use strict';
    var AR = '٠١٢٣٤٥٦٧٨٩';

    function toLatin(node) {
        var t = node.nodeValue, o = '', k, changed = false;
        for (var i = 0; i < t.length; i++) {
            k = AR.indexOf(t[i]);
            if (k >= 0) { o += String(k); changed = true; } else { o += t[i]; }
        }
        if (changed) { node.nodeValue = o; }
    }

    function numerals(root) {
        if (!root) { return; }
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        var n;
        while ((n = w.nextNode())) {
            if (n.parentElement && /^(SCRIPT|STYLE|INPUT|TEXTAREA)$/.test(n.parentElement.tagName)) { continue; }
            toLatin(n);
        }
    }

    function answered() {
        return /[✓✗]/.test(document.body.innerText || '');
    }

    function gateMeaning() {
        var done = answered();
        var all = document.querySelectorAll('p,div,span,li');
        for (var i = 0; i < all.length; i++) {
            var e = all[i];
            if (e.childElementCount || !/^المعنى\s*:/.test((e.textContent || '').trim())) { continue; }
            if (done) {
                if (e.dataset.patchHidden) { e.style.visibility = ''; delete e.dataset.patchHidden; }
            } else if (!e.dataset.patchHidden) {
                e.style.visibility = 'hidden';
                e.dataset.patchHidden = '1';
            }
        }
    }

    function dayTotal() {
        var all = document.querySelectorAll('p,div,span,li');
        for (var i = 0; i < all.length; i++) {
            var e = all[i], t = (e.textContent || '').trim();
            if (e.childElementCount || t.length > 40) { continue; }
            if (/الأسبوع/.test(t) && /[0-9]+\s*دقيقة/.test(t)) {
                e.textContent = t.replace(/\s*·?\s*[0-9]+\s*دقيقة\s*·?\s*/, ' · ').replace(/\s*·\s*$/, '');
            }
        }
    }

    function sweep() {
        numerals(document.body);
        gateMeaning();
        dayTotal();
        armRatings();
    }

    /* the rating buttons are disabled until the word is opened, so the tap looks broken:
       open the word for him, then apply the rating he meant to give */
    function armRatings() {
        var all = document.querySelectorAll('button');
        for (var i = 0; i < all.length; i++) {
            var b = all[i], t = (b.textContent || '').trim();
            if (t !== 'عارفها' && t !== 'لسه مش حافظها') { continue; }
            if (b.dataset.patchArmed) {
                /* the app re-disables them on every new card, which leaves the list stuck
                   after the first word: keep them live, the handler reveals and answers */
                if (b.disabled) { b.disabled = false; }
                continue;
            }
            b.dataset.patchArmed = '1';
            b.disabled = false;
            b.addEventListener('click', function (ev) {
                if (!/دوس عشان تشوف المعنى/.test(document.body.innerText || '')) { return; }
                ev.stopPropagation(); ev.preventDefault();
                var label = (this.textContent || '').trim();
                var cards = document.querySelectorAll('button');
                for (var k = 0; k < cards.length; k++) {
                    if (/دوس عشان تشوف المعنى/.test(cards[k].textContent || '')) {
                        cards[k].click();
                        setTimeout(function () {
                            var again = [].slice.call(document.querySelectorAll('button')).filter(function (x) {
                                return (x.textContent || '').trim() === label && !x.disabled;
                            })[0];
                            if (again) { again.click(); }
                        }, 240);
                        return;
                    }
                }
            }, true);
        }
    }

    var queued = false;
    new MutationObserver(function () {
        if (queued) { return; }
        queued = true;
        setTimeout(function () { queued = false; sweep(); }, 120);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', sweep);
    } else { sweep(); }
})();

/* ================= v2h: in-task progress + دفتر جملّي ================= */
(function () {
    'use strict';

    /* ---- where am I? every task shows "X من Y" ---- */
    var TOTAL_KEY = 'b2patch.totals';
    var POS_KEY = 'b2patch.pos';

    function totals() {
        var t = { words: 0, qs: 0, day: '' };
        try { t = JSON.parse(sessionStorage.getItem(TOTAL_KEY)) || t; } catch (e) {}
        var list = document.querySelectorAll('.en-task-b small');
        var changed = false;
        for (var i = 0; i < list.length; i++) {
            var s = list[i].textContent || '';
            var w = s.match(/(\d+)\s*كلمات جديدة/), q = s.match(/(\d+)\s*أسئلة/);
            if (w && Number(w[1]) !== t.words) { t.words = Number(w[1]); changed = true; }
            if (q && Number(q[1]) !== t.qs) { t.qs = Number(q[1]); changed = true; }
        }
        var title = document.querySelector('.en-top-t');
        if (title) { t.day = (title.textContent || '').trim(); }
        if (changed) { try { sessionStorage.setItem(TOTAL_KEY, JSON.stringify(t)); } catch (e) {} }
        return t;
    }

    function wordsSeen(day, word) {
        var st = { day: '', words: [] };
        try { st = JSON.parse(sessionStorage.getItem(POS_KEY)) || st; } catch (e) {}
        if (st.day !== day || !st.words) { st = { day: day, words: [] }; }
        if (word && st.words[st.words.length - 1] !== word) { st.words.push(word); }
        try { sessionStorage.setItem(POS_KEY, JSON.stringify(st)); } catch (e) {}
        return st.words.length;
    }

    function progress() {
        var t = totals();
        var title = ((document.querySelector('.en-top-t') || {}).textContent || '').trim();
        var label = '', cur = 0, tot = 0, host = null;

        if (/كلمات اليوم/.test(title) && document.querySelector('.en-card')) {
            var w = document.querySelector('.en-big');
            if (!t.words || !w) { return; }
            tot = t.words;
            cur = Math.min(tot, wordsSeen(t.day, (w.textContent || '').trim()));
            host = document.querySelector('.en-card');
            label = 'كلمة ' + cur + ' من ' + tot;
        } else {
            var fill = document.querySelector('.en-bar-fill');
            host = document.querySelector('.en-q');
            if (!fill || !host || !t.qs) { return; }
            var pct = parseFloat((fill.style.width || '0').replace('%', '')) || 0;
            tot = t.qs;
            cur = Math.min(tot, Math.max(1, Math.round(pct / 100 * tot) + 1));
            label = 'سؤال ' + cur + ' من ' + tot;
        }

        if (!host || !host.parentNode) { return; }
        var el = document.querySelector('.patch-prog');
        if (!el) {
            el = document.createElement('p');
            el.className = 'patch-prog';
            host.parentNode.insertBefore(el, host);
        }
        if (el.textContent !== label) { el.textContent = label; }
    }

    /* ================= دفتر جملّي ================= */
    var NB = 'b2nb.v1';
    var DAY = 86400000;
    var PROMPTS = [
        'اكتب جملة عن حاجة عملتها النهاردة',
        'جملة عن شغلك أو دراستك',
        'جملة عن حد من عيلتك',
        'جملة عن حاجة ناوي تعملها بكرة',
        'جملة عن مكان بتحبه',
        'جملة عن أكل بتحبه',
        'جملة عن حاجة اتعلمتها جديد',
        'جملة عن رسالة أو مكالمة عملتها',
        'جملة عن ميعاد جاي',
        'جملة عن حاجة اشتريتها',
        'جملة عن حاجة نفسك تسافرلها',
        'جملة عن حاجة عجبتك في يومك'
    ];

    function nbLoad() {
        var d = { cards: [] };
        try { d = JSON.parse(localStorage.getItem(NB)) || d; } catch (e) {}
        if (!d.cards) { d.cards = []; }
        return d;
    }
    function nbSave(d) {
        try { localStorage.setItem(NB, JSON.stringify(d)); } catch (e) {}
    }
    function due(d) {
        var now = Date.now();
        return d.cards.filter(function (c) { return !c.due || c.due <= now; });
    }
    function prompt() {
        var d = nbLoad();
        return PROMPTS[d.cards.length % PROMPTS.length];
    }
    function speak(text) {
        try {
            if (!window.speechSynthesis) { return; }
            var u = new SpeechSynthesisUtterance(text);
            u.lang = 'en-US'; u.rate = .92;
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(u);
        } catch (e) {}
    }
    function el(tag, cls, txt) {
        var e = document.createElement(tag);
        if (cls) { e.className = cls; }
        if (txt != null) { e.textContent = txt; }
        return e;
    }

    var sheet = null, body = null, head = null, fab = null;

    function build() {
        fab = el('button', 'patch-fab');
        fab.type = 'button';
        fab.setAttribute('aria-label', 'دفتر جملّي');
        fab.innerHTML = '<span aria-hidden="true">✍️</span><b class="patch-fab-n"></b>';
        fab.addEventListener('click', open);

        sheet = el('div', 'patch-nb');
        sheet.hidden = true;
        head = el('div', 'patch-nb-head');
        body = el('div', 'patch-nb-body');
        sheet.appendChild(head);
        sheet.appendChild(body);
        document.body.appendChild(fab);
        document.body.appendChild(sheet);
        badge();
    }

    function badge() {
        var n = due(nbLoad()).length;
        var b = fab && fab.querySelector('.patch-fab-n');
        if (b) { b.textContent = n ? String(n) : ''; b.hidden = !n; }
    }

    function open() {
        sheet.hidden = false;
        document.documentElement.style.overflow = 'hidden';
        home();
    }
    function close() {
        sheet.hidden = true;
        document.documentElement.style.overflow = '';
        badge();
    }

    function headFor(title, sub) {
        head.textContent = '';
        var x = el('button', 'patch-nb-x', '✕');
        x.type = 'button';
        x.setAttribute('aria-label', 'اقفل');
        x.addEventListener('click', close);
        var h = el('h2', null, title);
        var s = el('small', null, sub || '');
        head.appendChild(x); head.appendChild(h); head.appendChild(s);
    }

    function hint() {
        try {
            if (localStorage.getItem('b2nb.hint')) { return; }
            localStorage.setItem('b2nb.hint', '1');
        } catch (e) { return; }
        var t = el('div', 'patch-hint');
        t.textContent = '✍️ دفتر جملّي: اكتب جملة إنجليزي بكلامك كل يوم، والتطبيق يرجعها لك للمراجعة.';
        var x = el('button', 'patch-hint-x', 'تمام');
        x.type = 'button';
        t.appendChild(x);
        document.body.appendChild(t);
        setTimeout(function () { if (t.parentNode) { t.parentNode.removeChild(t); } }, 9000);
        x.addEventListener('click', function () { if (t.parentNode) { t.parentNode.removeChild(t); } });
    }

    function home() {
        var d = nbLoad(), n = due(d).length;
        headFor('دفتر جملّي', d.cards.length + ' جملة');
        body.textContent = '';

        var p = el('p', 'patch-nb-prompt', prompt());
        var ta = el('textarea', 'patch-nb-ta');
        ta.setAttribute('dir', 'ltr');
        ta.setAttribute('placeholder', 'Write one sentence in English…');
        ta.setAttribute('autocapitalize', 'sentences');
        var row = el('div', 'patch-nb-row');
        var save = el('button', 'patch-nb-btn pri', 'احفظ الجملة');
        save.type = 'button';
        row.appendChild(save);

        var note = el('p', 'patch-nb-note');

        save.addEventListener('click', function () {
            var txt = (ta.value || '').trim();
            if (txt.length < 3) { note.textContent = 'اكتب الجملة الأول.'; return; }
            var d2 = nbLoad();
            d2.cards.push({ id: 'c' + Date.now(), en: txt, at: Date.now(), due: Date.now() + DAY, iv: 1 });
            nbSave(d2);
            ta.value = '';
            note.textContent = 'اتحفظت. هنراجعها معاك تاني بعد يوم.';
            setTimeout(home, 900);
        });

        body.appendChild(p);
        body.appendChild(ta);
        body.appendChild(row);
        body.appendChild(note);

        var row2 = el('div', 'patch-nb-row');
        if (n) {
            var r = el('button', 'patch-nb-btn pri', 'راجع ' + n + ' جملة');
            r.type = 'button';
            r.addEventListener('click', review);
            row2.appendChild(r);
        }
        if (d.cards.length) {
            var l = el('button', 'patch-nb-btn', 'كل جملّي (' + d.cards.length + ')');
            l.type = 'button';
            l.addEventListener('click', list);
            row2.appendChild(l);
        }
        if (row2.childNodes.length) { body.appendChild(row2); }

        var why = el('p', 'patch-nb-prompt',
            'الفكرة: كل يوم جملة واحدة بكلامك إنت، عن حياتك. بعد يومين التطبيق يرجّعها لك. الجُمل دي بتتحفظ في موبايلك بس، ومش محتاجة نت.');
        body.appendChild(why);
    }

    function review() {
        var d = nbLoad(), q = due(d), i = 0;
        if (!q.length) { home(); return; }
        function show() {
            if (i >= q.length) {
                headFor('خلصت المراجعة', '');
                body.textContent = '';
                var done = el('p', 'patch-nb-note', 'تمام. الجُمل اللي فاكرها هتغيب فترة أطول، واللي نسيتها هرجّعها لك بكرة.');
                var b = el('button', 'patch-nb-btn pri', 'رجوع للدفتر');
                b.type = 'button'; b.addEventListener('click', home);
                body.appendChild(done); body.appendChild(b);
                badge();
                return;
            }
            var c = q[i];
            headFor('مراجعة', (i + 1) + ' من ' + q.length);
            body.textContent = '';
            var card = el('div', 'patch-nb-card');
            var en = el('p', 'patch-nb-en', c.en);
            card.appendChild(en);
            body.appendChild(card);
            var sp = el('div', 'patch-nb-row');
            var say = el('button', 'patch-nb-btn', 'اسمع 🔊');
            say.type = 'button';
            say.addEventListener('click', function () { speak(c.en); });
            sp.appendChild(say);
            body.appendChild(sp);

            var row = el('div', 'patch-nb-row');
            var no = el('button', 'patch-nb-btn', 'نسيتها');
            var yes = el('button', 'patch-nb-btn pri', 'فاكرها');
            no.type = 'button'; yes.type = 'button';
            function grade(ok) {
                var d2 = nbLoad();
                for (var k = 0; k < d2.cards.length; k++) {
                    var x = d2.cards[k];
                    if (x.id !== c.id) { continue; }
                    if (ok) { x.iv = Math.max(1, Math.round((x.iv || 1) * 2.5)); }
                    else { x.iv = 1; }
                    x.due = Date.now() + x.iv * DAY;
                }
                nbSave(d2);
                i++;
                show();
            }
            no.addEventListener('click', function () { grade(false); });
            yes.addEventListener('click', function () { grade(true); });
            row.appendChild(no); row.appendChild(yes);
            body.appendChild(row);
        }
        show();
    }

    function list() {
        var d = nbLoad();
        headFor('كل جملّي', d.cards.length + ' جملة');
        body.textContent = '';
        if (!d.cards.length) {
            body.appendChild(el('p', 'patch-nb-empty', 'لسه مفيش جُمل. اكتب أول جملة من الرئيسية.'));
            return;
        }
        d.cards.slice().reverse().forEach(function (c) {
            var it = el('div', 'patch-nb-item');
            var box = el('div');
            box.appendChild(el('p', 'patch-nb-en', c.en));
            var dt = new Date(c.at);
            var when = dt.getDate() + '/' + (dt.getMonth() + 1);
            box.appendChild(el('small', null, when + ' · بترجع كل ' + (c.iv || 1) + ' يوم'));
            it.appendChild(box);
            var say = el('button', 'patch-nb-del', '🔊');
            say.type = 'button';
            say.addEventListener('click', function () { speak(c.en); });
            var del = el('button', 'patch-nb-del', '✕');
            del.type = 'button';
            del.setAttribute('aria-label', 'امسح');
            del.addEventListener('click', function () {
                var d2 = nbLoad();
                d2.cards = d2.cards.filter(function (x) { return x.id !== c.id; });
                nbSave(d2);
                list();
            });
            it.appendChild(say); it.appendChild(del);
            body.appendChild(it);
        });
    }

    /* ---- run ---- */
    var queued = false;
    function sweep() { progress(); }
    new MutationObserver(function () {
        if (queued) { return; }
        queued = true;
        setTimeout(function () { queued = false; sweep(); }, 120);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });

    function boot() { build(); sweep(); setTimeout(hint, 2500); }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot); } else { boot(); }
})();
