/**
 * Restrict Copy Paste
 *  http://stackoverflow.com/a/13879876/2627022
 *  http://jsbin.com/yewuvaxani/edit?html,js,output
 *
 * required props:
 *  restrictCopyPaste
 *  maxPasteWords
 *  onMaxPasteWords
 *  name
 *  label
 * */

function getInputSelection(el) {
    let start = 0;
    let end = 0;
    let normalizedValue;
    let range;
    let textInputRange;
    let len;
    let endRange;

    if (typeof el.selectionStart === 'number' && typeof el.selectionEnd === 'number') {
        start = el.selectionStart;
        end = el.selectionEnd;
    } else {
        range = document.selection.createRange();

        if (range && range.parentElement() === el) {
            len = el.value.length;
            normalizedValue = el.value.replace(/\r\n/g, '\n');

            // Create a working TextRange that lives only in the input
            textInputRange = el.createTextRange();
            textInputRange.moveToBookmark(range.getBookmark());

            // Check if the start and end of the selection are at the very end
            // of the input, since moveStart/moveEnd doesn't return what we want
            // in those cases
            endRange = el.createTextRange();
            endRange.collapse(false);

            if (textInputRange.compareEndPoints('StartToEnd', endRange) > -1) {
                start = len;
                end = len;
            } else {
                start = -textInputRange.moveStart('character', -len);
                start += normalizedValue.slice(0, start).split('\n').length - 1;

                if (textInputRange.compareEndPoints('EndToEnd', endRange) > -1) {
                    end = len;
                } else {
                    end = -textInputRange.moveEnd('character', -len);
                    end += normalizedValue.slice(0, end).split('\n').length - 1;
                }
            }
        }
    }

    return {
        start,
        end,
    };
}

function onkeyup(e) {
    const t = e;
    t.dataset.lastLength = t.value.length;
}

function onpaste(e) {
    const t = e;
    // Opera 11.11+
    t.dataset.paste = 1;
    t.dataset.selection = JSON.stringify(getInputSelection(t));
}

function oninput(e, { maxPasteWords, onMaxPasteWords }) {
    const t = e;

    if (t.dataset.paste) {
        const selection = JSON.parse(t.dataset.selection);
        const pasteLength = t.value.length + selection.end - t.dataset.lastLength - selection.start;
        const pastedContent = t.value.substr(selection.start, pasteLength);

        if (pastedContent.split(' ').length > maxPasteWords) {
            t.value = t.value.substr(0, selection.start) + t.value.substr(selection.start + pasteLength);

            if (typeof onMaxPasteWords === 'function') onMaxPasteWords();
        }

        t.dataset.paste = 0;
        t.dataset.lastLength = t.value.length;
    }
}

function addCopyPasteListener({ maxPasteWords, onMaxPasteWords }, e) {
    const t = e.target;
    if (!t.dataset.EventListenerSet) {
        t.dataset.lastLength = t.value.length;

        if (window.addEventListener) {
            t.addEventListener('keyup', onkeyup.bind(null, t), false);
            t.addEventListener('paste', onpaste.bind(null, t), false);
            t.addEventListener('input', oninput.bind(null, t, { maxPasteWords, onMaxPasteWords }), false);
        }

        t.dataset.EventListenerSet = 1;
    }
}

export default {
    // Prevent Copy Paste - add listener
    addCopyPasteListenerToElement({ id, maxPasteWords, onMaxPasteWords }) {
        const t = document.getElementById(id);

        if (t && t.addEventListener) {
            t.addEventListener('focus', addCopyPasteListener.bind(null, { maxPasteWords, onMaxPasteWords }));
        }
    },

    // Prevent Copy Paste - remove listener
    removeCopyPasteListenerFromElement({ id }) {
        const t = document.getElementById(id);

        if (!t) return;

        if (t.dataset && t.dataset.EventListenerSet) {
            if (window.removeEventListener) {
                t.removeEventListener('keyup', onkeyup, false);
                t.removeEventListener('paste', onpaste, false);
                t.removeEventListener('input', oninput, false);
            }

            t.dataset.EventListenerSet = 0;
        }

        t.removeEventListener('focus', addCopyPasteListener);
    },
};
