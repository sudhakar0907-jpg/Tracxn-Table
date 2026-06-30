import PropTypes from 'prop-types';
import { Component } from 'react';
import clsx from '../../../../Utils/functions/clsx';
import { computedObjectKey } from './constants';

class TaxonomyRowRenderer extends Component {
    shouldComponentUpdate(nextProps) {
        const { row } = this.props;
        const { row: nextRow } = nextProps;

        return row !== nextRow || row.expanded !== nextRow.expanded;
    }

    renderRow = () => {
        const {
            row,
            row: { expanded, [computedObjectKey]: { depth = 0 } = {} } = {},
            index: idx,
            slim,
            columns,
            isSecondary = false,
            taxonomyBackground,
            taxonomyLines,
        } = this.props;
        const className = slim ? 'txn--padding-2' : 'txn--padding txn--padding-top-4 txn--padding-bottom-4';
        const { rowConfig: { highlight = false } = {} } = row;

        // Make sure you add className `rowCellClassName` from column config to each top depth divs
        return (
            <div
                className={`comp--gridtable-taxonomy__row ${
                    taxonomyLines ? 'comp--gridtable-taxonomy__row-has-lines' : ''
                }`}
                key={`${idx}_${row.id}_${!!expanded}_${isSecondary}`}>
                {columns.map(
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
                                <TaxonomyRowRenderer
                                    row={row}
                                    index={idx}
                                    slim={slim}
                                    columns={subColumns}
                                    isSecondary
                                    taxonomyBackground={taxonomyBackground}
                                    taxonomyLines={taxonomyLines}
                                />
                            );
                        } else if (RowCellRenderer) {
                            rowContent = (
                                <RowCellRenderer
                                    rowIndex={idx}
                                    headerCellIndex={i}
                                    headerCell={{ ...columns[i] }}
                                    columns={columns}
                                    rowCell={row[key]}
                                    row={row}
                                />
                            );
                        }

                        return (
                            <div
                                className={clsx(
                                    cellIdentifierClass,
                                    'comp--gridtable__row-cell',
                                    taxonomyBackground && `background-color-level-${Math.min(depth, 4)}`,
                                    highlight && 'comp--gridtable__row-cell-highlight',
                                )}
                                key={key}>
                                {rowContent}
                            </div>
                        );
                    },
                )}
            </div>
        );
    };

    render() {
        return this.renderRow();
    }
}

TaxonomyRowRenderer.propTypes = {
    // Support both array of objects/object with key value pairs
    row: PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
        children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]),
        rowConfig: PropTypes.shape({}),
        expanded: PropTypes.bool,
    }).isRequired,
    columns: PropTypes.arrayOf(PropTypes.object).isRequired,
    index: PropTypes.number,
    slim: PropTypes.bool,
    isSecondary: PropTypes.bool,
    taxonomyBackground: PropTypes.bool,
    taxonomyLines: PropTypes.bool,
};

TaxonomyRowRenderer.defaultProps = {
    index: 0,
    slim: false,
    isSecondary: false,
    taxonomyBackground: true,
    taxonomyLines: true,
};

export default TaxonomyRowRenderer;
