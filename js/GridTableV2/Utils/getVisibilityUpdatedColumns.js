/**
 * Filters and updates an array of column objects based on their visibility.
 *
 * @param {Array} columns - The array of column objects to be processed.
 * @param {Array} visibleColumns - The array of keys representing visible columns.
 * @returns {Array} A new array of column objects where non-visible columns are marked as hidden.
 */
export default (columns, visibleColumns) =>
    columns.map(column => (visibleColumns.includes(column.key) ? column : { ...column, hidden: true }));
