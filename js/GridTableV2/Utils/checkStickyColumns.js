import { getClientProperties } from '@tracxn/utils/build/es/browser';
import getOrderedColumns from './getOrderedColumns';
import isStickyPositionSupported from './isStickyPositionSupported';

export const getLastStickyIndex = columns => {
    // If position sticky is not supported, return -1
    if (!isStickyPositionSupported) return -1;

    const lastStickyIndex = [...columns].reverse().findIndex(col => col.sticky && !col.hidden);

    if (lastStickyIndex !== -1) {
        return columns.length - 1 - lastStickyIndex;
    }

    return lastStickyIndex;
};

// find sticky column index and append sticky:true to all previous columns
// Only top level columns can be sticky & Nested columns cannot be sticky
const checkStickyColumns = (columns, stickyIndex) => {
    const { isMobile = false } = getClientProperties();
    if (isMobile) return columns.map(c => ({ ...c, sticky: false }));

    let localStickyIndex = stickyIndex;

    // If sticky index is not provided, compute.
    if (localStickyIndex === undefined) {
        localStickyIndex = getLastStickyIndex(columns);
    }

    // If position sticky is not supported, return actual columns
    if (localStickyIndex !== -1 && isStickyPositionSupported) {
        return columns.map((col, index) => {
            if (index <= localStickyIndex) {
                return { ...col, sticky: true };
            }
            return col;
        });
    }

    return columns.map(c => ({ ...c, sticky: false }));
};

export const getFrozenKeys = (columns, reOrderKeys, freezeIndex) => {
    const currentColumns = getOrderedColumns(columns, reOrderKeys);
    const freezedIndexKeys = currentColumns.filter((col, index) => index <= freezeIndex);

    return freezedIndexKeys.map(col => col.key);
};

export default checkStickyColumns;
