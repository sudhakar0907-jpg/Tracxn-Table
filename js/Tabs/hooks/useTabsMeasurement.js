import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import throttle from 'lodash/throttle';
import { PILL_TAB_GAP_PX, PILL_TAB_MD_GAP_PX, RESIZE_THROTTLE_MS, SEGMENTED_BORDERED_MARGIN_PX } from '../constants';
import { getTotalTabWidth } from '../utils';

const getTabWidth = ({ isPillTab, element, size = 'sm', isLastTab }) => {
    if (!element) return 0;
    if (isPillTab) {
        if (size === 'md') {
            return element.offsetWidth + (isLastTab ? 0 : PILL_TAB_MD_GAP_PX);
        }
        return element.offsetWidth + PILL_TAB_GAP_PX;
    }
    return element.offsetWidth;
};

/**
 * Measures tab widths and container width using ResizeObserver.
 * Updates when layout changes (icons, fonts, resize).
 *
 * @param {Object} options
 * @param {boolean} options.isPillTab
 * @param {string} options.size
 * @param {boolean} options.segmented
 * @param {boolean} options.bordered
 * @param {boolean} options.isPrimaryTab
 * @param {number} options.tabCount
 */
export default function useTabsMeasurement({ isPillTab, size, segmented, bordered, isPrimaryTab, tabCount }) {
    const containerRef = useRef(null);
    const tabRefs = useRef([]);
    const [measurements, setMeasurements] = useState({
        tabWidths: [],
        tabWidth: 0,
        tabContentWidth: 0,
    });

    const measure = useCallback(() => {
        const container = containerRef.current;
        if (!container) return;

        const isSegmentedBordered = segmented && bordered;
        const widths = [];

        tabRefs.current.forEach((el, index) => {
            if (!el) return;
            const isLastTab = index === tabCount - 1;
            const baseWidth =
                getTabWidth({
                    isPillTab,
                    element: el,
                    size,
                    isLastTab,
                }) || 0;
            // Segmented+bordered: offsetWidth doesn't include margins, add gap so scroll/overflow math stays accurate.
            widths[index] = isSegmentedBordered && !isLastTab ? baseWidth + SEGMENTED_BORDERED_MARGIN_PX : baseWidth;
        });

        const tabWidth = container.offsetWidth;
        const tabContentWidth = getTotalTabWidth(widths, isPrimaryTab);

        setMeasurements(prev => {
            const widthsEqual =
                prev.tabWidths.length === widths.length &&
                prev.tabWidths.every((w, i) => w === widths[i]) &&
                prev.tabWidth === tabWidth &&
                prev.tabContentWidth === tabContentWidth;
            if (widthsEqual) return prev;
            return { tabWidths: widths, tabWidth, tabContentWidth };
        });
    }, [isPillTab, size, segmented, bordered, isPrimaryTab, tabCount]);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const elements = tabRefs.current.filter(Boolean);
        if (!container || elements.length === 0) {
            return undefined;
        }

        const throttledMeasure = throttle(measure, RESIZE_THROTTLE_MS, { leading: true, trailing: true });

        // eslint-disable-next-line compat/compat -- ResizeObserver is required for layout measurement
        const resizeObserver = new ResizeObserver(() => {
            throttledMeasure();
        });

        resizeObserver.observe(container);
        elements.forEach(el => resizeObserver.observe(el));

        measure();

        return () => {
            throttledMeasure.cancel();
            resizeObserver.disconnect();
        };
    }, [measure, tabCount]);

    const setTabRef = useCallback((index, el) => {
        tabRefs.current[index] = el;
    }, []);

    return {
        containerRef,
        tabRefs,
        setTabRef,
        measurements,
        measure,
    };
}
