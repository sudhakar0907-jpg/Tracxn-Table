import '../../../../stylesheets/GridTableV2/HOC/withHighlightRows.scss';

/**
 * @typedef {import('../../GridTable').GridTableV2Props} WithHighlightRowsProps
 */

const HighlightRowRenderer = props => {
    const { slim = false, row, index = 0, columns } = props;

    const className = slim ? 'txn--padding-2' : 'txn--padding txn--padding-top-8 txn--padding-bottom-8';
    const { rowConfig: { highlight = false } = {} } = row;

    return columns.map(
        ({ key, rowCellRenderer: RowCellRenderer, rowCellClassName, rowCellLayoutClassName, rowCellLayout }, i) => {
            const cellIdentifierClass = `${className} ${rowCellClassName} ${rowCellLayoutClassName}`;

            let rowContent = (
                <p className={rowCellLayout.truncateText ? 'txn--text-truncate' : ''} title={row[key]}>
                    {row[key]}
                </p>
            );
            if (RowCellRenderer) {
                rowContent = (
                    <RowCellRenderer
                        rowIndex={index}
                        headerCellIndex={i}
                        headerCell={columns[i]}
                        columns={columns}
                        rowCell={row[key]}
                        row={row}
                    />
                );
            }

            return (
                <div
                    className={`${cellIdentifierClass} comp--gridtable__row-cell${
                        highlight ? ' comp--gridtable__row-cell-highlight' : ''
                    }${highlight && i === 0 ? ' comp--gridtable__row-cell-highlight-border' : ''}`}
                    data-walk-through-id={`gridtable-row-${index}-cell-${key}`}
                    key={key}>
                    {rowContent}
                </div>
            );
        },
    );
};

/**
 * Highlight row  and add the left blue border first visible column.
 * ! Nested rows not supported
 *
 * @param {React.ComponentType<WithHighlightRowsProps>} Child - Component to wrap
 * @returns {React.FC<WithHighlightRowsProps>} Enhanced component with highlight rows support
 */
function withHighlightRows(Child) {
    /**
     * @type {React.FC<WithHighlightRowsProps>}
     */
    const highlightRows = props => {
        return <Child {...props} rowRenderer={args => <HighlightRowRenderer {...args} />} />;
    };

    return highlightRows;
}

export default withHighlightRows;
