import { useMemo } from 'react';
import '../../../../stylesheets/GridTableV2/HOC/withSerialNumber.scss';

/**
 * @typedef {import('../../GridTable').GridTableV2Props} WithSerialNumberProps
 */

const serialNumberRowCellRenderer = (props, RowCellRenderer) => {
    const { addOn = [], rowIndex, rowCell, headerCell: { rowCellLayout = {}, key = '' } = {} } = props;
    const node = (
        <span
            className="comp--gridtable__row-serial-number txn--text-right txn--margin-right-8"
            key={`${key}_${rowIndex}_serialnumber`}>
            {rowIndex + 1}.
        </span>
    );

    return RowCellRenderer ? (
        <RowCellRenderer {...props} addOn={[node, ...addOn]} key={`${key}_${rowIndex}`} />
    ) : (
        <p className="txn--display-flex-row txn--flex-align-center" title={rowCell} key={`${key}_${rowIndex}`}>
            {node}
            {addOn}
            <span className={rowCellLayout.truncateText ? 'txn--text-truncate' : ''}>{rowCell}</span>
        </p>
    );
};

const getColumnsWithSerialNumberFormatter = (columns = []) => {
    const firstVisibleColumn = columns.findIndex(c => !c.hidden);

    return columns.map((c, i) =>
        i === firstVisibleColumn
            ? {
                  ...c,
                  rowCellRenderer: props => serialNumberRowCellRenderer(props, c.rowCellRenderer),
              }
            : c,
    );
};

/**
 * Display the row serial number in first visible column.
 * ! Nested rows not supported
 *
 * @param {React.ComponentType<WithSerialNumberProps>} Child - Component to wrap
 * @returns {React.FC<WithSerialNumberProps>} Enhanced component with serial numbers
 */
function withSerialNumber(Child) {
    /**
     * @type {React.FC<WithSerialNumberProps>}
     */
    const serialNumber = props => {
        const { columns } = props;

        const memoizedColumns = useMemo(() => getColumnsWithSerialNumberFormatter(columns), [columns]);

        return <Child {...props} columns={memoizedColumns} />;
    };

    return serialNumber;
}

export default withSerialNumber;
