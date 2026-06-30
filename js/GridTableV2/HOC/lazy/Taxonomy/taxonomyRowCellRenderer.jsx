import { computedObjectKey } from './constants';

/* eslint-disable react/prop-types */
function TaxonomyRowCellRenderer(props, RowCellRenderer, onExpandCollapse) {
    const {
        row = {},
        headerCell: { rowCellLayout },
        rowCell,
        rowIndex,
    } = props;
    const {
        children,
        expanded,
        [computedObjectKey]: { depth, isLastChildren, hideLinesIndicatorIndex = [] } = {},
    } = row;
    const hasChildren = children && children.length;
    const iconWidth = 21;
    const indentPlaceholderWidth = 18;
    const icon =
        depth === 0
            ? `comp--gridtable-taxonomy__row-expander-stroke fa-angle-${expanded ? 'down' : 'right'}`
            : `fa-regular ${expanded ? 'fa-square-minus' : 'fa-square-plus'}`;
    const contentWidth =
        depth === 0 ? `calc(100% - ${iconWidth}px)` : `calc(100% - ${depth * indentPlaceholderWidth + iconWidth}px)`;
    return (
        <>
            {new Array(depth).fill(indentPlaceholderWidth).map((width, index) => (
                <div
                    key={`${width}_${index + 1}`}
                    className={`
                            txn--display-inline-block
                            txn--vertical-align-middle
                            comp--gridtable-taxonomy__row-space
                            ${!hideLinesIndicatorIndex.includes(index) ? 'active' : ''}
                            ${depth === index + 1 ? 'h-last' : ''}
                            ${isLastChildren ? 'v-last' : ''}
                        `}
                    style={{ width, left: index * indentPlaceholderWidth + 10 }} // 10 - Padding left
                />
            ))}
            {!hasChildren ? (
                <div
                    className="txn--display-inline-block txn--vertical-align-middle comp--gridtable-taxonomy__row-icon"
                    style={{ width: iconWidth, position: 'relative', left: depth * indentPlaceholderWidth }}
                />
            ) : null}
            {hasChildren ? (
                <div
                    className="txn--display-inline-block txn--text-center txn--font-medium
                    txn--cursor-pointer comp--gridtable-taxonomy__row-expander"
                    style={{ width: iconWidth, position: 'relative', left: depth * indentPlaceholderWidth }}>
                    <i
                        className={`txn--padding-left-2 txn--padding-right-2 fa ${icon} txn--vertical-align-middle txn--margin-right-4`}
                        onClick={() => onExpandCollapse(row, rowIndex)}
                        tabIndex="0"
                        role="button"
                        aria-label={expanded ? 'collapse' : 'expand'}
                        onKeyPress={e => {
                            if (e.which === 13) {
                                onExpandCollapse(row, rowIndex);
                            }
                        }}
                    />
                </div>
            ) : null}
            <div
                style={{
                    width: contentWidth,
                    position: 'relative',
                    left: depth * indentPlaceholderWidth,
                }}
                className="txn--font-medium txn--display-inline-block txn--vertical-align-middle">
                {RowCellRenderer ? (
                    <RowCellRenderer {...props} />
                ) : (
                    <p className={rowCellLayout.truncateText ? 'txn--text-truncate' : ''} title={rowCell}>
                        {rowCell}
                    </p>
                )}
            </div>
        </>
    );
}

export default TaxonomyRowCellRenderer;
/* eslint-enable react/prop-types */
