import { useSortable } from '@dnd-kit/sortable';
import { isNumeric } from '@tracxn/utils';
import throttle from 'lodash/throttle';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Rnd } from 'react-rnd';
import clsx from '../../../Utils/functions/clsx';
import DefaultHeaderCellRenderer from '../../Utils/DefaultHeaderCellRenderer';
import getDropIndicatorPosition from '../../Utils/getDropIndicatorPosition';
import DndContextWrapper from './DndContextWrapper';
import DropIndicator from './DropIndicator';

export const THROTTLE_DURATION = 20;

const HeaderCell = props => {
    const {
        column = {},
        index,
        items,
        isLastColumn,
        activeId = null,
        overId = null,
        isGrabbed,
        freezeIndex,
        dragActiveIndex,
        setDragActiveIndex,
        onColumnResize,
        isInstanceMounted,
        disableReordering,
        ...restProps
    } = props;
    const {
        name,
        key,
        minWidth,
        maxWidth,
        width,
        headerCellRenderer: HeaderCellRenderer,
        headerCellLayoutClassName,
        headerCellLayout = {},
        highlightHeaderCell,
        initialWidth,
        sticky,
        headerMenuItems,
    } = column;
    const { resizable, slim, isSecondaryColumn, columns, rowDensity } = restProps;
    const { over, attributes, listeners, node, setNodeRef, transform, transition } = useSortable({
        id: key,
        disabled: sticky || isSecondaryColumn,
    });

    const className =
        'txn--display-flex-row txn--flex-wrap-wrap txn--flex-align-center txn--full-height txn--full-width txn--padding-vertical-4 txn--padding-horizontal-8';
    const hasSecondaryColumn = column.columns?.length;
    const dropIndicatorPosition = getDropIndicatorPosition({ isGrabbed, items, key, activeId, overId });
    const isFrozen = index <= freezeIndex;

    const mainCellContent = (
        <div className={`${className} ${headerCellLayout.cellContentClassName || ''}`}>
            {dropIndicatorPosition ? (
                <DropIndicator
                    className="txn--position-absolute"
                    color={isFrozen ? '#bdbdbd' : '#293348'}
                    dropIndicatorPosition={dropIndicatorPosition}
                    height={over?.rect?.height}
                    isFrozen={isFrozen}
                />
            ) : null}
            {HeaderCellRenderer ? (
                <HeaderCellRenderer
                    headerCellIndex={index}
                    headerCell={column}
                    columns={columns}
                    rowDensity={rowDensity}
                />
            ) : (
                <DefaultHeaderCellRenderer
                    slim={slim || isSecondaryColumn || hasSecondaryColumn}
                    name={name}
                    truncateText={headerCellLayout.truncateText}
                />
            )}
        </div>
    );

    const cellContent =
        !disableReordering &&
        sticky &&
        headerMenuItems?.some(menuItem => ['freeze', 'unfreeze'].includes(menuItem.value.key)) ? (
            <span title="This column is locked. Unlock it to reorder.">{mainCellContent}</span>
        ) : (
            mainCellContent
        );

    let dragClassName = '';
    if (dragActiveIndex === index) {
        dragClassName = 'active';
    } else if (dragActiveIndex !== -1) {
        dragClassName = 'hide';
    }

    const isResizedColumn = isNumeric(initialWidth) && isNumeric(width) && width !== initialWidth;

    const style = {
        transform: CSS.Transform ? CSS.Transform.toString(transform) : undefined,
        transition,
        maxWidth: isResizedColumn ? width : undefined,
    };

    return (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div
            data-walk-through-id={`gridtable-column-cell${isSecondaryColumn ? '-secondary' : ''}-${key}`}
            className={clsx(
                'comp--gridtable__column-cell',
                hasSecondaryColumn && 'comp--gridtable__column-has-secondary txn--display-flex-column',
                !disableReordering && (sticky ? 'txn--cursor-not-allowed' : 'comp--gridtable__cursor-grab'),
                !disableReordering && !sticky && 'comp--gridtable__column-cell-reorderable',
                highlightHeaderCell && 'comp--gridtable__column-cell-highlight',
            )}
            style={style}
            {...(disableReordering ? {} : { ref: setNodeRef, ...listeners, ...attributes })}
            onMouseDown={(...args) => {
                if (!disableReordering && node.current?.contains(args[0]?.target)) {
                    listeners?.onMouseDown?.(...args);
                }
            }}>
            {/**
             * Disable resize option in secondary columns
             * React Rnd has side affects(will affect sibling elements) & its better to wrap in a div
             */}
            <div className="comp--gridtable__column-cell-content">
                {resizable && !isSecondaryColumn ? (
                    <Rnd
                        size={{
                            width,
                            height: '100%',
                        }}
                        style={{
                            position: 'relative',
                            display: 'flex',
                            touchAction: 'pan-x',
                            zIndex: 1,
                            cursor: 'inherit',
                            ...(isLastColumn ? { overflow: 'hidden' } : {}),
                        }}
                        minWidth={minWidth}
                        maxWidth={maxWidth}
                        className={headerCellLayoutClassName}
                        enableResizing={{
                            top: false,
                            right: true,
                            bottom: false,
                            left: false,
                            topRight: false,
                            bottomRight: false,
                            bottomLeft: false,
                            topLeft: false,
                        }}
                        resizeHandleClasses={{
                            right: `comp--gridtable__column-cell-resize-handler ${dragClassName}`,
                        }}
                        resizeHandleStyles={{
                            right: {
                                width: 3,
                                right: 0,
                                zIndex: index,
                                borderRadius: 4,
                                ...(!slim ? { height: 'calc(100% - 8px)', top: 4 } : {}),
                            },
                        }}
                        disableDragging
                        moveAxis="none"
                        onResizeStart={() => setDragActiveIndex(index)}
                        // 'n' from params below is referring to the node
                        onResize={(e, direction, n) => onColumnResize(n, true)}
                        onResizeStop={(e, direction, n) => {
                            onColumnResize(n, false);
                            // Wait for throttle to complete
                            setTimeout(() => {
                                if (isInstanceMounted) {
                                    setDragActiveIndex(-1);
                                }
                            }, THROTTLE_DURATION + 5);
                        }}>
                        {cellContent}
                    </Rnd>
                ) : (
                    <div style={{ width }} className={headerCellLayoutClassName}>
                        {cellContent}
                    </div>
                )}
            </div>
            {hasSecondaryColumn ? (
                <Columns
                    columns={column.columns}
                    isSecondaryColumn
                    onColumnResize={() => {}}
                    disableReordering={disableReordering}
                    slim={slim}
                />
            ) : null}
        </div>
    );
};

const StaticWrapper = ({ children }) => {
    return children({});
};

const getColumnMap = columns => {
    return Object.fromEntries(columns.map((column, index) => [column.key, { column, index }]));
};

export const columnsDefaultProps = {
    rowDensity: 'comfortable',
    disableReordering: false,
    resizable: false,
    isSecondaryColumn: false,
    stretchLastColumnToFillRemainingWidth: false,
    headerHeight: '',
    reorderKeys: [],
    onDragEnd: () => {},
};

const Columns = allProps => {
    const props = {
        ...columnsDefaultProps,
        ...Object.fromEntries(Object.entries(allProps).filter(([, v]) => v !== undefined)),
    };

    const {
        headerHeight,
        columns,
        onColumnResize,
        isSecondaryColumn,
        stretchLastColumnToFillRemainingWidth,
        reorderKeys,
        onDragEnd,
        disableReordering,
    } = props;

    const isInstanceMounted = useRef(true);
    const [dragActiveIndex, setDragActiveIndex] = useState(-1);
    const [items, setItems] = useState(() => columns.map(column => column.key));

    /**
     * Map of all columns key: { column, index }
     * To pass actual column and its index as per columns array to get correct reference
     * Update column map when columns reordered by customize option
     */
    const columnMap = useMemo(() => getColumnMap(columns), [columns]);

    useEffect(() => {
        isInstanceMounted.current = true;

        return () => {
            isInstanceMounted.current = false;
        };
    }, []);

    const handleColumnResize = useCallback(
        throttle(({ offsetWidth }, isResizeActive, i) => {
            const index = i || dragActiveIndex;
            if (!isInstanceMounted) {
                return;
            }

            /**
             * When column resizes, if it has secondary columns
             * Reset secondary column width to initial values,
             * so that all secondary columns will scale with resize
             */
            const childColumns =
                columns[index] && columns[index].columns
                    ? {
                          columns: columns[index].columns.map(c => ({
                              ...c,
                              width: c.initialWidth,
                              minWidth: c.initialMinWidth,
                          })),
                      }
                    : {};

            // Update current column width to new width
            columns[index] = { ...columns[index], width: offsetWidth, ...childColumns };

            let columnsToReturn = columns;

            if (stretchLastColumnToFillRemainingWidth) {
                /**
                 * When column resizes, the last column will stretch and take remaining width,
                 * if totalWidth is less than available width
                 * In this scenario we manipulate last column's width & minWidth(set minWidth to width)
                 * so that user cannot resize it to smaller width
                 *
                 * But, if user resizes any previous columns to larger size, we should allow
                 * resizing of last column to smaller width
                 *
                 * Here, we reset minWidth to its initial value, so that last column will be
                 * resizable to smaller width again
                 */
                columnsToReturn = columns.map(c => ({ ...c, minWidth: c.initialMinWidth }));
            }

            onColumnResize(isResizeActive, columnsToReturn, index);
        }, THROTTLE_DURATION),
        [dragActiveIndex],
    );

    useEffect(() => {
        if (reorderKeys.length) setItems(reorderKeys);
    }, [reorderKeys]);

    const TableHeaderWrapper = disableReordering ? StaticWrapper : DndContextWrapper;

    return (
        <div
            data-walk-through-id={`gridtable-column${isSecondaryColumn ? '-secondary' : ''}`}
            className={clsx('comp--gridtable__column', isSecondaryColumn && 'comp--gridtable__column-secondary')}
            {...(headerHeight ? { style: { height: headerHeight } } : {})}>
            <TableHeaderWrapper onDragEnd={onDragEnd} columns={columns} items={items} setItems={setItems}>
                {itemProps => (
                    <>
                        {(isSecondaryColumn ? items : reorderKeys).map((item, index) => {
                            const columnInfo = columnMap[item];

                            return columnInfo ? (
                                <HeaderCell
                                    {...props}
                                    key={item}
                                    column={columnInfo.column}
                                    index={columnInfo.index}
                                    isLastColumn={index === items.length - 1}
                                    {...itemProps}
                                    dragActiveIndex={dragActiveIndex}
                                    setDragActiveIndex={setDragActiveIndex}
                                    onColumnResize={handleColumnResize}
                                    isInstanceMounted={isInstanceMounted}
                                />
                            ) : null;
                        })}
                    </>
                )}
            </TableHeaderWrapper>
        </div>
    );
};

export default Columns;
