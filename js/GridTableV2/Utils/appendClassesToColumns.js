const defaultLayout = {
    textAlign: 'left', // Align header contents to ('center', 'left', 'right')
    verticalAlign: 'middle', // Align header contents to ('middle', 'top', 'bottom')
    truncateText: true, // Default `true`
};

// Row and Column content align classes
const getLayoutClassName = (type, { textAlign, verticalAlign }) => {
    const textDirection = ['left', 'right', 'center'].includes(textAlign) ? textAlign : defaultLayout.textAlign;
    const verticalDirection = ['middle', 'top', 'bottom'].includes(verticalAlign)
        ? verticalAlign
        : defaultLayout.verticalAlign;

    if (type === 'row') return `txn--text-${textDirection} txn--vertical-align-${verticalDirection}`;

    if (type === 'header') {
        let align = 'flex-start';
        if (verticalDirection === 'middle') {
            align = 'center';
        } else if (verticalDirection === 'bottom') {
            align = 'flex-end';
        }

        return `txn--text-${textDirection} txn--full-height txn--display-flex-column txn--flex-justify-${align}`;
    }

    return '';
};

const appendClassesToColumns = (gridIdentifier, columns, parentRowKey = null) =>
    columns.map(col => {
        const { key, headerCellLayout = {}, rowCellLayout = {}, columns: subColumns } = col;
        const hCellLayout = { ...defaultLayout, ...headerCellLayout };
        const rCellLayout = { ...defaultLayout, ...rowCellLayout };

        let newColumns = {
            ...col,
            headerCellLayout: hCellLayout,
            rowCellLayout: rCellLayout,
            rowCellClassName: `comp--gridtable__row-cell-${gridIdentifier}${
                parentRowKey ? `-${parentRowKey}` : ''
            }-${key}`,
            headerCellLayoutClassName: getLayoutClassName('header', hCellLayout),
            rowCellLayoutClassName: getLayoutClassName('row', rCellLayout),
        };

        if (subColumns && subColumns.length) {
            newColumns = { ...newColumns, columns: appendClassesToColumns(gridIdentifier, subColumns, key) };
        }

        return newColumns;
    });

export default appendClassesToColumns;
