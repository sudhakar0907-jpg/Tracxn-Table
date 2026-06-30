import isEqual from 'lodash/isEqual';
import { memo } from 'react';
import clsx from '../../../../Utils/functions/clsx';
import getClassName from '../../../Utils/getRowDensityClasses';

const CheckboxRowRenderer = props => {
    const { slim = false, row, index = 0, columns, rowClassName = '', rowDensity, ...restProps } = props;

    const className = getClassName({ rowDensity, slim });
    const { rowConfig: { selected = false } = {} } = row || {};

    return columns.map(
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
            const hasSecondaryRow = subColumns?.length;
            const secondaryRowClass = hasSecondaryRow ? 'comp--gridtable__row-cell-hassecondary' : '';
            const cellIdentifierClass = `${
                hasSecondaryRow ? secondaryRowClass : className
            } ${rowCellClassName} ${rowCellLayoutClassName}`;

            let rowContent = (
                <p className={rowCellLayout.truncateText ? 'txn--text-truncate' : ''} title={row[key]}>
                    {row[key]}
                </p>
            );
            if (hasSecondaryRow) {
                rowContent = (
                    <div
                        data-walk-through-id={`gridtable-row-${index}`}
                        className={clsx('comp--gridtable__row', rowClassName)}>
                        <CheckboxRowRenderer {...props} row={row} columns={subColumns} />
                    </div>
                );
            } else if (RowCellRenderer) {
                rowContent = (
                    <RowCellRenderer
                        rowIndex={index}
                        headerCellIndex={i}
                        headerCell={columns[i]}
                        columns={columns}
                        rowCell={row[key]}
                        row={row}
                        rowDensity={rowDensity}
                        rowClassName={rowClassName}
                        {...restProps}
                    />
                );
            }

            return (
                <div
                    className={`${cellIdentifierClass} comp--gridtable__row-cell${
                        selected ? ' comp--gridtable__row-cell-selected' : ''
                    }`}
                    data-walk-through-id={`gridtable-row-${index}-cell-${key}`}
                    key={key}>
                    {rowContent}
                </div>
            );
        },
    );
};

export default memo(CheckboxRowRenderer, (prevProps, nextProps) => {
    const { row, row: { rowConfig: { selected } = {} } = {}, reorderKeys } = prevProps;
    const { row: nextRow, row: { rowConfig: { selected: nextSelected } = {}, reorderKeys: nextReorderKeys } = {} } =
        nextProps;

    return !(row !== nextRow || selected !== nextSelected || !isEqual(reorderKeys, nextReorderKeys)); // will re-render
});
