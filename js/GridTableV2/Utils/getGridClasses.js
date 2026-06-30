const getGridClasses = ({
    separatorBorders,
    tableOuterBorderStyle: { type: tableOuterBorderType = 'shadow' } = {},
    tableRowsType,
    identifier,
    gridClassName,
    stickyPositionSupported,
    hasScrollParent,
    legendMapping,
    useWindowSticky,
}) => {
    // Add separators(borders), horizontal/vertical for rows & vertical for columns
    const { horizontal: horizontallyBordered, vertical: verticallyBordered } = {
        horizontal: true,
        vertical: true,
        ...separatorBorders,
    };

    let gridClasses = `
        comp--gridtable-v2
        comp--gridtable__${identifier}
        comp--gridtable__${identifier}-width-sync
        comp--gridtable__outer-border-style-${tableOuterBorderType}
        comp--gridtable__table-rows-type-${tableRowsType}
        ${stickyPositionSupported ? 'comp--gridtable__has-sticky-support' : 'comp--gridtable__no-sticky-support'}
        ${
            // eslint-disable-next-line no-nested-ternary
            hasScrollParent
                ? useWindowSticky
                    ? 'comp--gridtable__has-window-sticky-container'
                    : 'comp--gridtable__has-parent-scroll-container'
                : 'comp--gridtable__no-parent-scroll-container'
        }
        ${Object.keys(legendMapping || {}).length ? 'comp--gridtable__has-legends' : ''}
        ${gridClassName}
    `;
    if (horizontallyBordered) {
        gridClasses = `${gridClasses}
        comp--gridtable__bordered-horizontal`;
    }
    if (verticallyBordered) {
        gridClasses = `${gridClasses}
        comp--gridtable__bordered-vertical`;
    }

    return gridClasses;
};

export default getGridClasses;
