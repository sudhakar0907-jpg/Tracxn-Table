import clsx from '../Utils/functions/clsx';
import { getBorderRadiusClasses } from './utils';

/**
 * @typedef {Object} SlidingIndicatorProps
 * @property {number} indicatorLeft - Indicator left position (required)
 * @property {number} indicatorWidth - Indicator width (required)
 * @property {boolean} [animate=true] - Enable animation
 * @property {'sm'|'md'} [size='sm'] - Tab size
 */

/**
 * Sliding indicator for segmented+bordered tabs
 * @type {React.FC<SlidingIndicatorProps>}
 */
function SlidingIndicator({ indicatorLeft, indicatorWidth, animate = true, size = 'sm' }) {
    if (!indicatorWidth || indicatorWidth <= 0) return null;

    return (
        <div
            label="Sliding Indicator"
            className={clsx(
                'comp-tab__sliding-indicator',
                'txn--position-absolute txn--background-color-white txn--pointer-event-none',
                animate && 'animated',
                getBorderRadiusClasses(size),
            )}
            style={{ left: `${indicatorLeft}px`, width: `${indicatorWidth}px` }}
        />
    );
}

export default SlidingIndicator;
