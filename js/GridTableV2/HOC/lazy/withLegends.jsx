import { useMemo, useState } from 'react';
import { EMPTY_OBJECT } from '../../../../constant';
import '../../../../stylesheets/GridTableV2/HOC/withLegends.scss';
import clsx from '../../../Utils/functions/clsx';
import getId from '../../Utils/getId';

/**
 * @typedef {import('../../GridTable').GridTableV2Props & {
 *   legendMapping?: Object
 * }} WithLegendsProps
 */

const getMappedClassPostfix = (legendMapping, identifier) => {
    // Create unique postfix class name for split row and create stylesheet for the same
    const mappedClassPostfix = {};
    Object.keys(legendMapping || {}).forEach(k => {
        mappedClassPostfix[k] = `${identifier}_${k.replace(/[^a-z]/gi, '')}`;
    });

    return mappedClassPostfix;
};

const injectLegendRenderer = (mappedClassPostfix, columns = []) => {
    const newColumns = [...columns];

    // Manipulate columns by reference
    for (let i = 0; i < newColumns.length; i++) {
        const col = { ...newColumns[i] };
        const { rowCellRenderer: RowCellRenderer, columns: subColumns } = col;
        const hasSecondaryRow = subColumns && subColumns.length;

        if (hasSecondaryRow) {
            col.columns = injectLegendRenderer(mappedClassPostfix, subColumns);
        }

        const withLegendsRowCellRenderer = ({ rowIndex, headerCellIndex, headerCell, columns: cols, rowCell, row }) => {
            const { rowCellLayout } = headerCell;
            const { rowConfig: { legend } = {} } = row;

            const rowCellContent = RowCellRenderer ? (
                <RowCellRenderer
                    rowIndex={rowIndex}
                    headerCellIndex={headerCellIndex}
                    headerCell={headerCell}
                    columns={cols}
                    rowCell={rowCell}
                    row={row}
                />
            ) : (
                <p className={rowCellLayout.truncateText ? 'txn--text-truncate' : ''} title={rowCell}>
                    {rowCell}
                </p>
            );

            if (legend && legend[headerCell.key]) {
                const legendClassName = `comp--gridtable__row-cell--legend-${
                    mappedClassPostfix[legend[headerCell.key]]
                }`;

                return (
                    <>
                        <div className={`comp--gridtable__row-cell--legend ${legendClassName}`} />
                        <div className="txn--position-relative">{rowCellContent}</div>
                    </>
                );
            }

            return rowCellContent;
        };

        col.rowCellRenderer = withLegendsRowCellRenderer;

        newColumns[i] = col;
    }

    return newColumns;
};

const getLegendIndicators = legendMapping =>
    Object.keys(legendMapping || {}).map(k => (
        <span key={k} className="comp--gridtable__legend-indicator txn--margin-left-8">
            <span style={{ background: legendMapping[k] }} className="txn--margin-right-4 txn--border" />
            {k}
        </span>
    ));

const getLegendClassStyles = (mappedClassPostfix, legendMapping, identifier) => {
    let legendClassStyles = '';
    Object.keys(mappedClassPostfix).forEach(k => {
        legendClassStyles = `${legendClassStyles} .comp--gridtable-v2.comp--gridtable__${identifier} .comp--gridtable__row-cell--legend-${mappedClassPostfix[k]} { background: ${legendMapping[k]}; }`;
    });

    return legendClassStyles;
};

/**
 * Display table legends
 *
 * Modifies column `rowCellRenderer` with custom `rowCellRenderer`(also renders original one inside it),
 * which displays legend(background colors to specific cells of the row) and shows legend bar at
 * top of the table if legend config is found
 *
 * @param {React.ComponentType<WithLegendsProps>} Child - Component to wrap
 * @returns {React.FC<WithLegendsProps>} Enhanced component with legends support
 */
function withLegends(Child) {
    /**
     * @type {React.FC<WithLegendsProps>}
     */
    const Legends = props => {
        const { identifier: propIdentifier = null, legendMapping = EMPTY_OBJECT, columns, slim = false } = props;

        const [identifier] = useState(() => propIdentifier || getId());
        const mappedClassPostfix = useMemo(
            () => getMappedClassPostfix(legendMapping, identifier),
            [legendMapping, identifier],
        );

        const hasLegend = legendMapping && Object.keys(legendMapping).length > 0;

        // If no legend mapping found, return child
        if (!hasLegend) {
            return <Child {...props} />;
        }

        const legendClassStyles = useMemo(
            () => getLegendClassStyles(mappedClassPostfix, legendMapping, identifier),
            [mappedClassPostfix, legendMapping, identifier],
        );

        const legendIndicators = useMemo(() => getLegendIndicators(legendMapping), [legendMapping]);

        const columnsWithLegends = useMemo(
            () => injectLegendRenderer(mappedClassPostfix, columns),
            [mappedClassPostfix, columns],
        );

        const indicatorClassName = slim ? 'txn--padding-2' : 'txn--padding txn--padding-top-8 txn--padding-bottom-8';

        return (
            <div className="comp--gridtable-with-legends">
                <style
                    type="text/css"
                    // eslint-disable-next-line react/no-danger
                    dangerouslySetInnerHTML={{
                        __html: legendClassStyles,
                    }}
                />
                <div className={`comp--gridtable__${identifier}-width-sync`}>
                    <div className={clsx(indicatorClassName, 'comp--gridtable__legend-bar')}>{legendIndicators}</div>
                </div>
                <Child {...props} columns={columnsWithLegends} identifier={identifier} />
            </div>
        );
    };

    return Legends;
}

export default withLegends;
