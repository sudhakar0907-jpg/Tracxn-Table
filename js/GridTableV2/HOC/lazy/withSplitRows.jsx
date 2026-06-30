import { isArray, isNumeric, isString } from '@tracxn/utils';
import { EMPTY_OBJECT } from '../../../../constant';
import '../../../../stylesheets/GridTableV2/HOC/withSplitRows.scss';

/**
 * @typedef {import('../../GridTable').GridTableV2Props} WithSplitRowsProps
 */

// TODO - Nested rows
const splitRowsRowRenderer = props => {
    const {
        row,
        slim = false,
        columns,
        index: idx,
        separatorBorders: { vertical: verticalBorders = false } = EMPTY_OBJECT,
    } = props;
    const className = slim ? 'txn--padding-2' : 'txn--padding txn--padding-top-8 txn--padding-bottom-8';

    return columns.map(
        (
            {
                key,
                rowCellRenderer: RowCellRenderer,
                rowCellClassName,
                splitRows,
                rowCellLayoutClassName,
                rowCellLayout,
            },
            i,
        ) =>
            splitRows && isArray(row[key]) ? (
                <div
                    key={`${key}_wrapper`}
                    className={`${rowCellClassName} ${rowCellLayoutClassName} comp--gridtable__row-cell`}
                    {...(!verticalBorders ? { 'data-vertical-borders': 'true' } : {})}>
                    {row[key].map((data, index) => (
                        <div
                            /* eslint-disable-next-line react/no-array-index-key */
                            key={`${key}_${data}_${index}`}
                            title={isString(data) || isNumeric(data) ? data : ''}
                            className={`${className} comp--gridtable__row-cell--split`}>
                            <p
                                className={rowCellLayout.truncateText ? 'txn--text-truncate' : ''}
                                title={isString(data) || isNumeric(data) ? data : ''}>
                                {data}
                            </p>
                        </div>
                    ))}
                </div>
            ) : (
                <div
                    className={`${className} ${rowCellClassName} ${rowCellLayoutClassName} comp--gridtable__row-cell`}
                    key={key}>
                    {RowCellRenderer ? (
                        <RowCellRenderer
                            rowIndex={idx}
                            headerCellIndex={i}
                            headerCell={columns[i]}
                            columns={columns}
                            rowCell={row[key]}
                            row={row}
                        />
                    ) : (
                        <p className={rowCellLayout.truncateText ? 'txn--text-truncate' : ''} title={row[key]}>
                            {row[key]}
                        </p>
                    )}
                </div>
            ),
    );
};

/**
 * HOC to add split rows support to GridTable
 * @param {React.ComponentType<WithSplitRowsProps>} Component - Component to wrap
 * @returns {React.FC<WithSplitRowsProps>} Enhanced component with split rows support
 * @type {(Component: React.ComponentType<WithSplitRowsProps>) => React.FC<WithSplitRowsProps>}
 */
const withSplitRows = Component => props => <Component {...props} rowRenderer={splitRowsRowRenderer} />;

export default withSplitRows;
