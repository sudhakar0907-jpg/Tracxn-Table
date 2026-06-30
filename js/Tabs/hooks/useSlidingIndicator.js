import { useMemo } from 'react';
import { SEGMENTED_BORDERED_MARGIN_PX } from '../constants';

/**
 * Computes sliding indicator position and width for segmented+bordered tabs.
 * @param {Object} options
 * @param {number[]} options.tabWidths
 * @param {number} options.activeTab
 * @param {number} options.translateX
 * @param {number} options.tabDataLength
 */
export default function useSlidingIndicator({ tabWidths, activeTab, translateX, tabDataLength }) {
    return useMemo(() => {
        if (!tabWidths.length || activeTab >= tabDataLength) {
            return { indicatorLeft: 0, indicatorWidth: 0 };
        }

        const isLastTab = activeTab === tabDataLength - 1;
        const indicatorLeft = tabWidths.slice(0, activeTab).reduce((sum, width) => sum + width, 0) + translateX;
        const indicatorWidth = (tabWidths[activeTab] || 0) - (isLastTab ? 0 : SEGMENTED_BORDERED_MARGIN_PX);

        return { indicatorLeft, indicatorWidth };
    }, [tabWidths, activeTab, translateX, tabDataLength]);
}
