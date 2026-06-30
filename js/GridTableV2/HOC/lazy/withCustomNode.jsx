import { useMemo } from 'react';

/**
 * @typedef {import('../../GridTable').GridTableV2Props & {
 *   customNode?: React.ComponentType
 * }} WithCustomNodeProps
 */

const customNodeRowCellRenderer = (props, RowCellRenderer, { node: Node }) => {
    const { addOn = [], row, rowIndex, rowCell, headerCell: { rowCellLayout = {}, key = '' } = {} } = props;

    return RowCellRenderer ? (
        <RowCellRenderer
            {...props}
            addOn={[<Node row={row} rowIndex={rowIndex} />, ...addOn]}
            key={`${key}_${rowIndex}`}
        />
    ) : (
        <p className="txn--display-flex-row txn--flex-align-center" title={rowCell} key={`${key}_${rowIndex}`}>
            <Node row={row} rowIndex={rowIndex} />
            {addOn}
            <span className={rowCellLayout.truncateText ? 'txn--text-truncate' : ''}>{rowCell}</span>
        </p>
    );
};

const getColumnsWithCustomNodeFormatter = (columns = [], { node }) => {
    const firstVisibleColumn = columns.findIndex(c => !c.hidden);

    return columns.map((c, i) =>
        i === firstVisibleColumn
            ? {
                  ...c,
                  rowCellRenderer: props => customNodeRowCellRenderer(props, c.rowCellRenderer, { node }),
              }
            : c,
    );
};

/**
 * Display the custom node in first visible column.
 *
 * !  Nested rows not supported
 * @param {React.ComponentType<WithCustomNodeProps>} Child - Component to wrap
 * @param {React.ComponentType} [node] - Custom node component
 * @returns {React.FC<WithCustomNodeProps>} Enhanced component with custom node
 */
function withCustomNode(Child, node) {
    /**
     * @type {React.FC<WithCustomNodeProps>}
     */
    const TableWithCustomNode = props => {
        const { columns, customNode } = props;

        const columnsWithCustomNode = useMemo(
            () => getColumnsWithCustomNodeFormatter(columns, { node: node || customNode }),
            [columns, customNode],
        );
        return <Child {...props} columns={columnsWithCustomNode} />;
    };

    return TableWithCustomNode;
}

export default withCustomNode;
