import appendClassesToColumns from './appendClassesToColumns';
import checkStickyColumns from './checkStickyColumns';

const getVisibleColumns = columns => columns.filter(c => !c.hidden);

const MIN_WIDTH = 50;
const MAX_WIDTH = 800;

/**
 * Returns the width within the specified range of minimum and maximum values.
 *
 * @param {number} width - The width value to be checked and adjusted.
 * @param {number} minWidth - The minimum width allowed.
 * @param {number} maxWidth - The maximum width allowed.
 * @returns {number} - The adjusted width value within the specified range.
 */
const getWidth = (width, minWidth, maxWidth) => {
    if (width < minWidth) {
        return Math.max(minWidth, MIN_WIDTH);
    }
    if (width > maxWidth) {
        return Math.min(maxWidth, MAX_WIDTH);
    }

    return width;
};

// Try to parse ratio unit and return ratio as number, else return undefined
const parseRatio = width => {
    const type = typeof width;

    if (type === 'string') {
        const w = width.trim();
        const isRatio = w.endsWith('r');

        if (isRatio) {
            return parseInt(w.substr(0, w.length - 1), 10);
        }
    }

    return undefined;
};

// Calculate single ratio width given initial columns and total available width
export const getSingleRatioWidth = (columns, totalWidth) => {
    const { sumRatioWidths, sumNumberWidths } = getVisibleColumns(columns).reduce(
        (prev, { width }) => {
            const type = typeof width;

            if (type === 'number') {
                return { ...prev, sumNumberWidths: prev.sumNumberWidths + width };
            }
            if (type === 'string') {
                const ratio = parseRatio(width) || 0;
                return { ...prev, sumRatioWidths: prev.sumRatioWidths + ratio };
            }

            return prev;
        },
        { sumRatioWidths: 0, sumNumberWidths: 0 },
    );

    const availableWidthForRatio = totalWidth - sumNumberWidths;
    const singleRatioWidth = availableWidthForRatio / sumRatioWidths;

    return singleRatioWidth;
};

// Map old columns width to new columns
export const mapColumns = (oldColumns, newColumns) => {
    const oldColsMap = oldColumns.reduce((prev, curr) => {
        const acc = prev;

        acc[curr.key] = curr;

        return acc;
    }, {});

    return newColumns.map(c => {
        const oldMapping = oldColsMap[c.key];
        if (oldMapping) {
            /**
             * Assuming width, minWidth & maxWidth doesn't change, if we don't retain previous
             * values, `stretchLastColumnToFillRemainingWidth` on last column will fail
             */
            const { width, minWidth, maxWidth, initialWidth, initialMinWidth } = oldMapping;
            return { ...c, width, minWidth, maxWidth, initialWidth, initialMinWidth };
        }
        return c;
    });
};

// Convert ratio to PX and return modified column with mapped width
const getRatioToPxColumns = (columns, singleRatioWidth, totalWidth, isSecondLevel) => {
    const ratioToPxColumns = columns.map(col => {
        const newCol = { ...col };
        const ratio = parseRatio(newCol.width);
        let ratioWidth;

        // Has ratio width
        if (ratio !== undefined) {
            if (isSecondLevel) {
                const secondarySingleRatioWidth = getSingleRatioWidth(columns, totalWidth);
                ratioWidth = ratio * secondarySingleRatioWidth;
            } else {
                ratioWidth = ratio * singleRatioWidth;
            }
        }

        const { minWidth = MIN_WIDTH, maxWidth = MAX_WIDTH } = newCol;
        // If ratioWidth is less than minWidth for column, set to minWidth
        const w = ratioWidth === undefined ? newCol.width : getWidth(ratioWidth, minWidth, maxWidth);
        newCol.width = getWidth(w, minWidth, maxWidth);

        if (newCol.columns && newCol.columns.length) {
            newCol.columns = getRatioToPxColumns(newCol.columns, undefined, newCol.width, true);
        }

        return newCol;
    });

    return ratioToPxColumns;
};

// Scale columns to fill available width
export default function processColumns({
    columns,
    totalWidth,
    gridIdentifier,
    stretchLastColumnToFillRemainingWidth,
    singleRatioWidth,
    parentRowKey = null,
}) {
    const visibleColumns = getVisibleColumns(columns);
    const ratioToPxColumns = getRatioToPxColumns(visibleColumns, singleRatioWidth);
    const columnsWithSticky = checkStickyColumns(ratioToPxColumns);
    const columnsWithRowClasses = appendClassesToColumns(gridIdentifier, columnsWithSticky, parentRowKey);
    let remainingFractionPx = 0;

    const newColumns = columnsWithRowClasses.reduce((prev, curr, index, cols) => {
        let { minWidth = 50, width } = curr;
        const prevCol = index > 0 ? prev[index - 1] : {};

        /**
         * Avoid subpixel rendering
         * Keep track of remaining fraction px and subtract from actual column width
         * Add remaining fraction px to last column
         */
        const fraction = width % 1;
        width -= fraction;
        remainingFractionPx += fraction;
        // Add remaining fraction PX to last column
        if (index === cols.length - 1) {
            width += remainingFractionPx % 1 > 0.5 ? Math.ceil(remainingFractionPx) : Math.floor(remainingFractionPx);
        }

        if (stretchLastColumnToFillRemainingWidth) {
            // ? DISABLED! in favour of maxWidth and auto scaling width table.
            /**
             * If it is last column and sum of all column width is less than totalWidth
             * scale the last column to fill the remaining width and make its minWidth as width
             * If there is only once column(in case of hidden/sub columns), set total width as
             * width and make its minWidth as width, so that last column cannot be resized to lesser width
             */
            if (cols.length === 1) {
                width = totalWidth;
                minWidth = totalWidth;
            } else if (index === cols.length - 1 && prevCol.posX + prevCol.width + width < totalWidth) {
                width = totalWidth - (prevCol.posX + prevCol.width);
                minWidth = width;
            }
        }

        const newColumn = {
            ...curr,
            width,
            minWidth,
            initialWidth: curr.initialWidth || curr.width, // curr.width will be used for first time
            initialMinWidth: stretchLastColumnToFillRemainingWidth ? curr.initialMinWidth || curr.minWidth : undefined, // curr.minWidth will be used for first time
            posX: index === 0 ? 0 : prevCol.posX + prevCol.width,
        };

        // Nested columns
        if (newColumn.columns && newColumn.columns.length) {
            newColumn.columns = processColumns({
                columns: newColumn.columns,
                totalWidth: newColumn.width,
                gridIdentifier,
                stretchLastColumnToFillRemainingWidth,
                singleRatioWidth,
                parentRowKey: newColumn.key,
            });
        }

        prev.push(newColumn);

        return prev;
    }, []);

    return newColumns;
}
