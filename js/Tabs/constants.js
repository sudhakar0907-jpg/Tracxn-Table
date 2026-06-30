export const SIZES = ['sm', 'md'];
export const DEFAULT_SIZE = SIZES[0];

export const pillTabVariantConfig = {
    1: { classNames: '' },
    2: { classNames: 'comp-tab--pills--invert' },
};

const BORDER_RADIUS_MAP = {
    sm: 'txn--border-radius-sm',
    md: 'txn--border-radius-smd',
};
export { BORDER_RADIUS_MAP };

/** Primary tabs: -1px margin per tab. 1 - length accounts for extra margin when last tab active/hover. */
export const PRIMARY_TAB_MARGIN_PX = 1;

/** Segmented+bordered: margin-right (px) on every non-last tab. offsetWidth doesn't include margins. */
export const SEGMENTED_BORDERED_MARGIN_PX = 1;

/** Mobile: don't scroll if scrollToWidth < tabWidth * threshold (stay at 0). */
export const MOBILE_SCROLL_THRESHOLD = 0.7;

/** Nav arrow: tolerance width for scroll = tabWidth * pct. */
export const NAV_TOLERANCE_PCT = 0.6;

/** Pill tab md size: gap (px) between tabs. */
export const PILL_TAB_MD_GAP_PX = 15;

/** Pill tab sm size: gap (px) between tabs. */
export const PILL_TAB_GAP_PX = 20;

/** computeVisibleChildWidth: max tabs to consider for tolerance. */
export const NAV_TAB_LIMIT = 5;

/** ResizeObserver: throttle (ms) for measure() to avoid excessive recalc during resize. */
export const RESIZE_THROTTLE_MS = 100;
