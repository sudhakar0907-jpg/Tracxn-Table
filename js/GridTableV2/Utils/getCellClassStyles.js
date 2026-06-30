/**
 * When Infinite scroller is used, it won't update rows until the reference of rows object is changed
 * Changing rows reference, re-renders entire list and is less performant
 * Eg: when column is resized, we want row cells to resize as well, to achieve that we need to
 *     change rows reference, which is not feasible
 *
 * To fix this, we use css classes and update their width when column is resized
 * We leverage React inline style tag to achieve this, create class name for each row cell and put in columns
 * .${rowCellClassName} { width: ${width}px !important; will-change: width; }
 */
const getCellClassStyles = (
    {
        columns,
        rows,
        identifier,
        availableWidth,
        totalWidth,
        scrollbarWidth,
        isBorderedTable = false,
        isResizeActive,
        resizeColumnIndex,
    },
    secondaryLevel = false,
) => {
    // If total width is less than available with, set table width to total width
    // use width-sync class in HOC outside grid to sync width with grid
    // (<= is important here, otherwise resize observer will trigger infinitely when table width is less than available width)
    const actualWidth = totalWidth + ((!secondaryLevel && scrollbarWidth) || 0) + (isBorderedTable ? 2 : 0);
    let cellClassString =
        actualWidth <= availableWidth && !secondaryLevel
            ? `.comp--gridtable__${identifier}-width-sync { width: ${actualWidth}px; }`
            : '';

    columns.forEach(({ width, sticky, posX, columns: subColumns, rowCellClassName }, i) => {
        if (subColumns && subColumns.length) {
            cellClassString = `${cellClassString} ${getCellClassStyles(
                { columns: subColumns, identifier, availableWidth, totalWidth },
                true,
            )}`;
        }

        // Nested columns cannot be sticky, reset their styles
        if (sticky && !secondaryLevel) {
            if (i === 0) {
                const nestedRowCell = `
                    .comp--gridtable-v2.comp--gridtable__${identifier}.comp--gridtable__has-sticky-support
                    .comp--gridtable__row
                    .comp--gridtable__row-cell
                    .comp--gridtable__row
                    .comp--gridtable__row-cell`;
                cellClassString = `${cellClassString} ${nestedRowCell} { left: unset; z-index: unset; }`;

                // If any column is sticky and section header exists, make section header to stick to the left
                const stickySectionHeaderRow = `
                    .comp--gridtable-v2.comp--gridtable__${identifier}.comp--gridtable__has-sticky-support
                    .comp--gridtable__row-section-header`;
                cellClassString = `${cellClassString} ${stickySectionHeaderRow} { left: 0; position: sticky; z-index: 1; width: ${Math.min(
                    availableWidth,
                    totalWidth,
                )}px; }`;
            }

            const rowCell = `
                .comp--gridtable-v2.comp--gridtable__${identifier}.comp--gridtable__has-sticky-support
                .comp--gridtable__row
                .comp--gridtable__row-cell`;
            const headerCell = `
                .comp--gridtable-v2.comp--gridtable__${identifier}.comp--gridtable__has-sticky-support
                .comp--gridtable__columns
                > .comp--gridtable__column
                > .comp--gridtable__column-cell`;

            cellClassString = `${cellClassString} ${rowCell}:nth-child(${
                i + 1
            }) { left: ${posX}px; position: sticky; z-index: 1; }`;
            cellClassString = `${cellClassString} ${headerCell}:nth-child(${
                i + 1
            }) { left: ${posX}px; position: sticky; z-index: 2; }`;

            // Add sticky shadow :after left position to grid wrapper class
            const isLastStickyColumn = columns[i + 1] && !columns[i + 1].sticky;
            // Show fixed column shadow only when rows are rendered
            if (isLastStickyColumn && rows.length) {
                const stickyShadowClass = `.comp--gridtable__wrapper-v2.comp--gridtable__wrapper-${identifier}.comp--gridtable__wrapper-sticky-shadow`;
                const shadowLeft = posX + width - 1;

                cellClassString = `${cellClassString} ${stickyShadowClass}:after { left: ${shadowLeft}px; display: block; }`;
            }
        }

        // Add rows right border on resize the column
        if (isResizeActive && i !== columns.length - 1 && i === resizeColumnIndex) {
            cellClassString = `${cellClassString} .${rowCellClassName} {  border-right: 1px dashed #337ab7; margin-right: -1px; }`;
        }

        cellClassString = `${cellClassString} .${rowCellClassName} { width: ${width}px !important; will-change: width; }`;
    });

    return cellClassString;
};

export default getCellClassStyles;
