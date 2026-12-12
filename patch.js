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
            if (!b.disabled || b.dataset.patchArmed) { continue; }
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
