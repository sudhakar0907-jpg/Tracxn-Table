/**
 * Calculate total offset top of element
 * */
function calcOffsetTop(calcElem) {
    let curtop = 0;
    let elem = calcElem;

    if (elem.offsetParent) {
        while (elem) {
            curtop += elem.offsetTop;
            if (!elem.offsetParent) {
                break;
            }
            elem = elem.offsetParent;
        }
    } else if (elem.offsetTop) {
        curtop += elem.offsetTop;
    }

    return curtop;
}

export default calcOffsetTop;
