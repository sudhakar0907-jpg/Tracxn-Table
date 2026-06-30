import { useCallback, useRef, useState } from 'react';
import { MOBILE_SCROLL_THRESHOLD, NAV_TAB_LIMIT, NAV_TOLERANCE_PCT } from '../constants';
import { getScrollToWidth, getTotalTabWidth } from '../utils';

function computeVisibleChildWidth({
    tabWidths,
    translateX,
    tabWidth,
    tabContentWidth,
    direction,
    tabLimit = NAV_TAB_LIMIT,
}) {
    if (!tabWidths.length) return 0;

    let toleranceWidth = 0;
    let sumOfTabWidth = 0;
    let currentTabLimitWidth = 0;
    let startIndex = 0;

    tabWidths.forEach((w, index) => {
        if (sumOfTabWidth >= Math.abs(translateX) && !currentTabLimitWidth) {
            startIndex = index;
            currentTabLimitWidth = w;
        } else if (currentTabLimitWidth > 0 && index <= startIndex + tabLimit) {
            currentTabLimitWidth += w;
        } else if (!currentTabLimitWidth) {
            sumOfTabWidth += w;
        }
    });

    if (direction === 'rtl' && tabContentWidth - (Math.abs(translateX) + tabWidth) < tabWidth) {
        toleranceWidth = tabContentWidth - (Math.abs(translateX) + tabWidth);
        toleranceWidth = Math.min(toleranceWidth, currentTabLimitWidth);
    } else if (direction === 'ltr' && Math.abs(translateX) < tabWidth) {
        toleranceWidth = Math.min(Math.abs(translateX), currentTabLimitWidth);
    } else {
        toleranceWidth = Math.min(tabWidth * NAV_TOLERANCE_PCT, currentTabLimitWidth);
    }

    return toleranceWidth;
}

/**
 * Handles desktop scroll state and navigation for tabs.
 *
 * @param {Object} options
 * @param {number[]} options.tabWidths
 * @param {number} options.tabWidth
 * @param {number} options.tabContentWidth
 * @param {number} options.activeTab
 * @param {boolean} options.isPrimaryTab
 * @param {boolean} options.isMobile
 */
export default function useTabsScroll({ tabWidths, tabWidth, tabContentWidth, activeTab, isPrimaryTab, isMobile }) {
    const [translateX, setTranslateX] = useState(0);
    const [showLeftNav, setShowLeftNav] = useState(false);
    const [showRightNav, setShowRightNav] = useState(false);

    const scrollToActiveTab = useCallback(
        containerRef => {
            if (!tabWidths.length) return;

            const totalTabWidth = getTotalTabWidth(tabWidths, isPrimaryTab);
            let scrollToWidth = getScrollToWidth(tabWidths, activeTab, isPrimaryTab);

            if (isMobile) {
                const container = containerRef?.current;
                if (container) {
                    scrollToWidth = Math.min(scrollToWidth, totalTabWidth - tabWidth);
                    container.scrollLeft = scrollToWidth < tabWidth * MOBILE_SCROLL_THRESHOLD ? 0 : scrollToWidth;
                }
                return;
            }

            const tx = translateX;
            let newTranslateX;
            if (scrollToWidth - Math.abs(tx) + (tabWidths[activeTab] || 0) < tabWidth) {
                newTranslateX = tx;
            } else if (scrollToWidth > totalTabWidth - tabWidth) {
                newTranslateX = -(totalTabWidth - tabWidth);
            } else {
                newTranslateX = -scrollToWidth;
            }

            setTranslateX(newTranslateX);
            setShowLeftNav(newTranslateX < 0);
            setShowRightNav(totalTabWidth - Math.abs(newTranslateX) > tabWidth);
        },
        [tabWidths, activeTab, isPrimaryTab, isMobile, tabWidth, translateX],
    );

    const scrollToActiveTabRef = useRef(scrollToActiveTab);
    scrollToActiveTabRef.current = scrollToActiveTab;
    const scrollToActiveTabStable = useCallback(containerRef => {
        scrollToActiveTabRef.current?.(containerRef);
    }, []);

    const updateNavVisibility = useCallback(() => {
        if (!tabWidths.length) return;
        const totalTabWidth = getTotalTabWidth(tabWidths, isPrimaryTab);
        const isTabContentWidthGreaterThanTabWidth = totalTabWidth > tabWidth;

        setShowLeftNav(false);
        setShowRightNav(isTabContentWidthGreaterThanTabWidth);
    }, [tabWidths, tabWidth, isPrimaryTab]);

    const navigate = useCallback(
        direction => {
            const toleranceWidth = computeVisibleChildWidth({
                tabWidths,
                translateX,
                tabWidth,
                tabContentWidth,
                direction,
            });

            const totalTabWidth = getTotalTabWidth(tabWidths, isPrimaryTab);

            if (direction === 'rtl') {
                const newTranslate = translateX - toleranceWidth;
                setTranslateX(newTranslate);
                setShowLeftNav(true);
                setShowRightNav(Math.abs(totalTabWidth) - Math.abs(newTranslate) > tabWidth);
            } else {
                const newTranslate = translateX + toleranceWidth;
                setTranslateX(newTranslate);
                setShowLeftNav(Math.abs(newTranslate) > 0);
                setShowRightNav(true);
            }
        },
        [tabWidths, translateX, tabWidth, tabContentWidth, isPrimaryTab],
    );

    return {
        translateX,
        showLeftNav,
        showRightNav,
        setTranslateX,
        scrollToActiveTab: scrollToActiveTabStable,
        updateNavVisibility,
        navigate,
    };
}
