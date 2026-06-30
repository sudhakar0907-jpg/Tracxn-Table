import { BORDER_RADIUS_MAP, PRIMARY_TAB_MARGIN_PX } from './constants';

/**
 * @param {string} [size='sm']
 * @returns {string}
 */
export function getBorderRadiusClasses(size = 'sm') {
    return BORDER_RADIUS_MAP[size] || BORDER_RADIUS_MAP.sm;
}

/**
 * Start value for reduce when summing tab widths.
 * For primary tabs: subtract the length of the tabs from the total width as we have -1px margin for individual tab.
 * 1 - length accounts for the extra margin when last tab is active/onHover.
 * @param {number} length - Number of tabs
 * @param {boolean} isPrimaryTab
 * @param {boolean} [forPartialSum=false] - Use -length for partial sum (e.g. widths to active tab)
 * @returns {number}
 */
function getTabWidthReduceStartValue(length, isPrimaryTab, forPartialSum = false) {
    if (!isPrimaryTab) return 0;
    return forPartialSum ? -length : PRIMARY_TAB_MARGIN_PX - length;
}

/**
 * Total width of all tabs (for overflow/scroll calculations).
 * For primary tabs: subtracts length from sum (we have -1px margin per tab; 1 - length for extra margin when last tab active/hover).
 * @param {number[]} widths - Array of tab widths
 * @param {boolean} isPrimaryTab
 * @returns {number}
 */
export function getTotalTabWidth(widths, isPrimaryTab) {
    const startValue = getTabWidthReduceStartValue(widths.length, isPrimaryTab);
    return widths.reduce((a, c) => a + c, startValue);
}

/**
 * Sum of widths for tabs before active (for scroll-to-active calculation).
 * For primary tabs: uses -length as reduce start (same -1px margin logic as total width).
 * @param {number[]} widths - Array of tab widths
 * @param {number} activeIndex
 * @param {boolean} isPrimaryTab
 * @returns {number}
 */
export function getScrollToWidth(widths, activeIndex, isPrimaryTab) {
    const tabWidthsToActiveTab = widths.slice(0, activeIndex);
    if (!tabWidthsToActiveTab.length) return 0;
    const startValue = getTabWidthReduceStartValue(tabWidthsToActiveTab.length, isPrimaryTab, true);
    return tabWidthsToActiveTab.reduce((a, c) => a + c, startValue);
}
