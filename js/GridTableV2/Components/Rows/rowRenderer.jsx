import isEqual from 'lodash/isEqual';
import { memo } from 'react';
import getOrderedColumns from '../../Utils/getOrderedColumns';
import getClassName from '../../Utils/getRowDensityClasses';
import { EMPTY_ARRAY } from '../../../../constant';

const defaultSeparatorBorders = { horizontal: true, vertical: false };

const GridTableRowRenderer = memo(
    props => {
        const {
            slim = false,
            rowRenderer: RowRenderer = null,
            row,
            idx = 0,
            columns: incomingColumns,
            isSecondaryRow = false,
            rowClassName = '',
            onRowClick = undefined,
            separatorBorders = defaultSeparatorBorders,
            rowDensity = 'comfortable',
            reorderKeys = EMPTY_ARRAY,
        } = props;
        const className = getClassName({ rowDensity, slim });
        const sectionHeaderClassName = slim ? 'txn--padding-2' : 'txn--padding-8';
        const { rowConfig: { sectionHeader } = {} } = row;

        let additionalRowProps = {};
        if (onRowClick && typeof onRowClick === 'function') {
            additionalRowProps = {
                tabIndex: 0,
                role: 'button',
                onClick: e => onRowClick({ row, idx, columns: incomingColumns, slim, event: e }),
                onKeyPress: e => {
                    if (e.which === 13) {
                        onRowClick({ row, idx, columns: incomingColumns, slim, event: e });
                    }
                },
            };
        }

        const columns = isSecondaryRow ? incomingColumns : getOrderedColumns(incomingColumns, reorderKeys);

        return (
            <>
                {sectionHeader && !isSecondaryRow ? (
                    <div
                        data-walk-through-id={`gridtable-row-${idx}-section-header`}
                        className={`comp--gridtable__row ${sectionHeaderClassName} comp--gridtable__row-section-header`}
                        key={`section_${row.id}_${idx}`}>
                        {sectionHeader}
                    </div>
                ) : null}
                <div
                    data-walk-through-id={`gridtable-row-${idx}`}
                    className={`comp--gridtable__row ${rowClassName}`}
                    {...additionalRowProps}>
                    {RowRenderer ? (
                        <RowRenderer
                            row={row}
                            index={idx}
                            slim={slim}
                            columns={columns}
                            separatorBorders={separatorBorders}
                            rowDensity={rowDensity}
                            reorderKeys={reorderKeys}
                        />
                    ) : (
                        columns.map(
                            (
                                {
                                    key,
                                    columns: subColumns,
                                    rowCellRenderer: RowCellRenderer,
                                    rowCellClassName,
                                    rowCellLayoutClassName,
                                    rowCellLayout,
                                },
                                i,
                            ) => {
                                const hasSecondaryRow = subColumns && subColumns.length;
                                const secondaryRowClass = hasSecondaryRow
                                    ? 'comp--gridtable__row-cell-hassecondary'
                                    : '';
                                const cellIdentifierClass = `${
                                    hasSecondaryRow ? secondaryRowClass : className
                                } ${rowCellClassName} ${rowCellLayoutClassName}`;

                                let rowContent = (
                                    <p
                                        className={rowCellLayout.truncateText ? 'txn--text-truncate' : ''}
                                        title={row[key]}>
                                        {row[key]}
                                    </p>
                                );
                                if (hasSecondaryRow) {
                                    rowContent = (
                                        <GridTableRowRenderer
                                            {...props}
                                            row={row}
                                            columns={subColumns}
                                            isSecondaryRow
                                        />
                                    );
                                } else if (RowCellRenderer) {
                                    rowContent = (
                                        <RowCellRenderer
                                            rowIndex={idx}
                                            headerCellIndex={i}
                                            headerCell={columns[i]}
                                            columns={columns}
                                            rowCell={row[key]}
                                            row={row}
                                            rowDensity={rowDensity}
                                        />
                                    );
                                }

                                return (
                                    <div
                                        className={`${cellIdentifierClass} comp--gridtable__row-cell`}
                                        data-walk-through-id={`gridtable-row-${idx}-cell-${key}`}
                                        key={key}>
                                        {rowContent}
                                    </div>
                                );
                            },
                        )
                    )}
                </div>
            </>
        );
    },
    (prevProps, nextProps) => {
        const { row, rowDensity, reorderKeys } = prevProps;
        const { row: nextRow, rowDensity: nextRowDensity, reorderKeys: nextReorderKeys } = nextProps;

        return row === nextRow && rowDensity === nextRowDensity && isEqual(reorderKeys, nextReorderKeys);
    },
);

export default GridTableRowRenderer;
