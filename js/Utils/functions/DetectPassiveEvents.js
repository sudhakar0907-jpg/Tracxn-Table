// https://github.com/rafrex/detect-passive-events
// adapted from https://github.com/WICG/EventListenerOptions/blob/gh-pages/explainer.md

// eslint-disable-next-line
function noop() {}

// note: have to set and remove a no-op listener instead of null
// (which was used previously), becasue Edge v15 throws an error
// when providing a null callback.
// https://github.com/rafrex/detect-passive-events/pull/3
const detectPassiveEvents = {
    update() {
        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            let passive = false;
            const options = Object.defineProperty({}, 'passive', {
                get() {
                    passive = true;
                    return passive;
                },
            });

            window.addEventListener('testPassiveEventSupport', noop, options);
            window.removeEventListener('testPassiveEventSupport', noop, options);
            detectPassiveEvents.hasSupport = passive;
        }
    },
};

detectPassiveEvents.update();

export default detectPassiveEvents;
