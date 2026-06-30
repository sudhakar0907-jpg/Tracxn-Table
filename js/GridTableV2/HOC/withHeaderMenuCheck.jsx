import { isArray } from '@tracxn/utils';
import isEqual from 'lodash/isEqual';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { EMPTY_ARRAY, EMPTY_FUNCTION, EMPTY_OBJECT } from '../../../constant';
import '../../../stylesheets/GridTableV2/HOC/withHeaderMenuCheck.scss';
import IconDropdown from '../../IconDropdownComponent';
import ClientProperties from '../../Utils/ClientProperties';
import clsx from '../../Utils/functions/clsx';
import { getLastStickyIndex } from '../Utils/checkStickyColumns';
import DefaultHeaderCellRenderer from '../Utils/DefaultHeaderCellRenderer';
import getOrderedColumns from '../Utils/getOrderedColumns';
import getUpdatedKeys from '../Utils/getUpdatedKeys';

/**
 * @typedef {Object} WithHeaderMenuCheckProps
 * @property {Array<Object>} columns - Table columns with menu items
 * @property {Object} [client] - Client info (isMobile)
 * @property {boolean} [isMobile] - Is mobile client
 * @property {boolean} [disableReordering=false] - Disable column reordering
 * @property {(event: Object) => void} [onDragEnd] - Drag end callback
 * @property {(args: Object) => void} [onHeaderMenuItemSelect] - Header menu item select callback
 * @property {(keys: string[]) => void} [onReorderKeysUpdate] - Reorder keys update callback
 * @property {string[]} [reorderKeys] - Current reorder keys
 * @property {boolean} [slim=false] - Slim table style
 */

const ALIGN_CONFIG = {
    top: 'flex-start',
    middle: 'center',
    bottom: 'flex-end',
};

const getFirstSortActiveMenuIndex = (columns = []) => {
    return columns.findIndex(({ headerMenuItems = [] } = {}) => {
        const activeMenuItem = isArray(headerMenuItems) && headerMenuItems.find(c => c.active);
        const activeItemType = (activeMenuItem && (activeMenuItem.type || activeMenuItem.value.type)) || '';
        const isSortActiveItem = activeItemType.toLowerCase() === 'sort';
        return isSortActiveItem;
    });
};

const getHeaderMenuItemsWithMoveActions = ({ freezeIndex, headerMenuItems = [], index, isMobile, totalColumn }) => {
    const updatedHeaderMenuItems = [...headerMenuItems];
    const hasFreezeItem = updatedHeaderMenuItems.find(item => item?.value?.type === 'FREEZE');
    /**
     * In the 'checkStickyColumns' function, we stop the columns from becoming sticky in Mobile.
     * Therefore, we are enabling the 'MOVE' action here.
     */
    const freezeColumn = !isMobile && index <= freezeIndex;
    const moveActionItems = [
        {
            addSeparator: true,
            ...(index === 0 || freezeColumn || (!isMobile && index === freezeIndex + 1) ? { disabled: true } : {}),
            icon: 'fa-arrow-left',
            label: 'Move Left',
            value: { type: 'MOVE', key: 'left' },
        },
        {
            ...(index === totalColumn - 1 || freezeColumn ? { disabled: true } : {}),
            icon: 'fa-arrow-right',
            label: 'Move Right',
            value: { type: 'MOVE', key: 'Right' },
        },
    ];

    /** If there is a Freeze item, add Move column actions first; if not, do so last */
    if (hasFreezeItem) updatedHeaderMenuItems.splice(-2, 0, ...moveActionItems);
    else updatedHeaderMenuItems.push(...moveActionItems);

    return updatedHeaderMenuItems;
};

const onItemSelect = ({
    columns,
    handleReorderKeysUpdate,
    headerCell,
    headerCellIndex,
    item,
    onHeaderMenuItemSelect,
    reorderKeys,
}) => {
    const { value: { type: itemType, key: itemKey } = {} } = item;
    const { key } = headerCell;

    /** handle Move options click */
    if (itemType === 'MOVE') {
        const updatedOrderedKeys = [...reorderKeys];

        /** itemKey can only be left or right */
        if (itemKey === 'left') {
            const prevIndex = headerCellIndex - 1;
            const prevItem = updatedOrderedKeys[prevIndex];

            updatedOrderedKeys[headerCellIndex] = prevItem;
            updatedOrderedKeys[prevIndex] = key;
        } else {
            const nextIndex = headerCellIndex + 1;
            const nextItem = updatedOrderedKeys[nextIndex];

            updatedOrderedKeys[headerCellIndex] = nextItem;
            updatedOrderedKeys[nextIndex] = key;
        }

        handleReorderKeysUpdate(updatedOrderedKeys);
        onHeaderMenuItemSelect({ item, headerCell, oldReorderKeys: reorderKeys, reorderKeys: updatedOrderedKeys });
        return;
    }

    onHeaderMenuItemSelect({ columns, headerCell, headerCellIndex, item });
};

const getHeaderWithMenu = (
    columns = [],
    onHeaderMenuItemSelect,
    { disableReordering, handleReorderKeysUpdate, isMobile, reorderKeys, slim = false } = {},
) => {
    const newColumns = [...columns];
    const lastStickyIndex = getLastStickyIndex(columns);
    const firstSortActiveMenuIndex = getFirstSortActiveMenuIndex(columns);

    // Manipulate columns by reference
    for (let i = 0; i < newColumns.length; i++) {
        let refCol = { ...newColumns[i] };
        const { headerMenuItems, headerCellRenderer: HeaderCellRenderer, columns: subColumns } = refCol;
        const hasSecondaryColumn = subColumns && subColumns.length;
        const updatedHeaderMenuItems = disableReordering
            ? headerMenuItems
            : getHeaderMenuItemsWithMoveActions({
                  freezeIndex: lastStickyIndex,
                  headerMenuItems,
                  index: i,
                  isMobile,
                  totalColumn: newColumns.length,
              });

        if (isArray(updatedHeaderMenuItems) && updatedHeaderMenuItems.length) {
            const activeMenuItem = updatedHeaderMenuItems.find(c => c.active);
            const activeItemType = (activeMenuItem && (activeMenuItem.type || activeMenuItem.value.type)) || '';
            const isSortActiveItem = firstSortActiveMenuIndex === i && activeItemType.toLowerCase() === 'sort';

            const headerCellRenderer = ({ headerCell, headerCellIndex, columns: cols, ...restProps }) => {
                const {
                    headerCellLayout: { truncateText, verticalAlign },
                } = headerCell;
                const verticalDirection = ALIGN_CONFIG[verticalAlign] || ALIGN_CONFIG.middle;
                const [opened, setOpened] = useState(false);

                const headerCellContent = (
                    <div
                        className={clsx(
                            'comp--gridtable__column-cell--menu',
                            'txn--full-height txn--full-width',
                            slim && 'comp--gridtable__column-cell--menu-slim',
                            `txn--display-flex-row txn--flex-align-${verticalDirection}`,
                        )}>
                        {isSortActiveItem ? (
                            <div className="comp--gridtable__column-cell--menu-left txn--margin-right-4">
                                <i className={`fa ${activeMenuItem.icon}`} aria-hidden="true" />
                            </div>
                        ) : null}
                        <div className="txn--flex-1 comp--gridtable__column-cell--menu-middle">
                            {HeaderCellRenderer ? (
                                <HeaderCellRenderer
                                    headerCellIndex={headerCellIndex}
                                    headerCell={headerCell}
                                    columns={cols}
                                    {...restProps}
                                />
                            ) : (
                                <DefaultHeaderCellRenderer
                                    slim={slim || hasSecondaryColumn}
                                    name={headerCell.name}
                                    truncateText={truncateText}
                                />
                            )}
                        </div>
                        <IconDropdown
                            title={headerCell?.name || ''}
                            options={updatedHeaderMenuItems}
                            defaultSelected={updatedHeaderMenuItems.find(c => c.active)}
                            autoUnselect
                            placement="bottom-end"
                            slimIcon
                            className={clsx(
                                'comp--gridtable__dropdown txn--full-height',
                                'txn--flex-align-center',
                                slim
                                    ? 'txn--padding-vertical-2 txn--padding-horizontal-4'
                                    : 'txn--padding-vertical-4 txn--padding-horizontal-8',
                            )}
                            popperProps={{
                                onToggle: setOpened,
                                popupClassName: 'comp--gridtable__dropdown-popper txn--border-radius',
                            }}
                            onItemSelect={item =>
                                onItemSelect({
                                    columns: cols,
                                    handleReorderKeysUpdate,
                                    headerCell,
                                    headerCellIndex,
                                    item,
                                    onHeaderMenuItemSelect,
                                    reorderKeys,
                                })
                            }
                            dropdownAnchor={
                                <i
                                    className={clsx(
                                        'fa fa-caret-down',
                                        'comp--gridtable__dropdown-icon',
                                        opened && 'opened',
                                    )}
                                />
                            }
                            width={200}
                        />
                    </div>
                );

                return headerCellContent;
            };

            refCol = { ...refCol, headerCellRenderer, ...(isSortActiveItem ? { highlightHeaderCell: true } : {}) };
        }

        if (hasSecondaryColumn) {
            refCol.columns = getHeaderWithMenu(subColumns, onHeaderMenuItemSelect, {
                disableReordering: true,
                slim: true,
            });
        }

        newColumns[i] = refCol;
    }

    return newColumns;
};

/**
 * Display column menu(icon drop down), if `headerMenuItems` found in column config
 *
 * !  Nested rows not supported
 * @param {React.ComponentType<WithHeaderMenuCheckProps>} Child - Component to wrap
 * @returns {React.FC<WithHeaderMenuCheckProps>} Enhanced component with header menu check
 */
function withHeaderMenuCheck(Child) {
    /**
     * @type {React.FC<WithHeaderMenuCheckProps>}
     */
    const HeaderMenuCheck = props => {
        const {
            columns: incomingColumns,
            client: { isMobile = false } = EMPTY_OBJECT,
            disableReordering = false,
            onDragEnd = EMPTY_FUNCTION,
            onHeaderMenuItemSelect = EMPTY_FUNCTION,
            onReorderKeysUpdate = EMPTY_FUNCTION,
            reorderKeys: incomingReorderKeys = EMPTY_ARRAY,
            slim = false,
        } = props;

        const [columns, setColumns] = useState(incomingColumns);
        const defaultOrderKeys = incomingReorderKeys.length
            ? [...incomingReorderKeys]
            : columns.filter(c => !c.hidden).map(c => c.key);
        const [reorderKeys, setReorderKeys] = useState(defaultOrderKeys);

        const handleReorderKeysUpdate = useCallback((updatedOrderedKeys, dnd = false) => {
            setReorderKeys(updatedOrderedKeys);
            if (!dnd && onReorderKeysUpdate) onReorderKeysUpdate(updatedOrderedKeys);
        }, []);

        const handleDragEnd = event => {
            const { reorderKeys: updatedOrderedKeys } = event;

            handleReorderKeysUpdate(updatedOrderedKeys, true);
            if (onDragEnd) onDragEnd(event);
        };

        useEffect(() => {
            if (incomingReorderKeys.length && !isEqual(reorderKeys, incomingReorderKeys)) {
                handleReorderKeysUpdate(incomingReorderKeys);
            } else {
                const { updatedReorderKeys, newColumnsKeys } = getUpdatedKeys({
                    prevColumns: columns,
                    nextColumns: incomingColumns,
                    reorderKeys,
                });

                /**
                 * Update 'reorderKeys' when,
                 * a new column got added to the columns or a column got removed from the columns
                 */
                if (newColumnsKeys.length || !isEqual(reorderKeys, updatedReorderKeys)) {
                    handleReorderKeysUpdate(updatedReorderKeys.concat(newColumnsKeys));
                }
            }
        }, [incomingColumns, incomingReorderKeys]);

        useEffect(() => {
            setColumns(incomingColumns);
        }, [incomingColumns]);

        const memoizedCol = useMemo(() => {
            const ordered = getOrderedColumns(columns, reorderKeys);
            return getHeaderWithMenu(ordered, onHeaderMenuItemSelect, {
                disableReordering,
                handleReorderKeysUpdate,
                isMobile,
                reorderKeys,
                slim,
            });
        }, [columns, reorderKeys, onHeaderMenuItemSelect, disableReordering, handleReorderKeysUpdate, isMobile, slim]);

        return <Child {...props} columns={memoizedCol} onDragEnd={handleDragEnd} reorderKeys={reorderKeys} />;
    };

    return props => (
        <ClientProperties>
            <HeaderMenuCheck {...props} />
        </ClientProperties>
    );
}

export default withHeaderMenuCheck;
