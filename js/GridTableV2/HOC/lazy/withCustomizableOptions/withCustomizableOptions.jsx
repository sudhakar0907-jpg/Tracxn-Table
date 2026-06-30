import { removeDuplicates } from '@tracxn/utils';
import isEqual from 'lodash/isEqual';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMPTY_ARRAY, EMPTY_FUNCTION, EMPTY_OBJECT } from '../../../../../constant';
import ButtonV2 from '../../../../ButtonV2';
import IconDropdownComponent from '../../../../IconDropdownComponent';
import ListCustomizer from '../../../../ListCustomizer/listCustomizer';
import ClientProperties from '../../../../Utils/ClientProperties';
import clsx from '../../../../Utils/functions/clsx';
import ColumnPresets from '../../../Components/ColumnPresets/ColumnPresets';
import checkStickyColumns, { getFrozenKeys, getLastStickyIndex } from '../../../Utils/checkStickyColumns';
import getId from '../../../Utils/getId';
import getOrderedColumns from '../../../Utils/getOrderedColumns';
import getUpdatedKeys from '../../../Utils/getUpdatedKeys';
import getVisibilityUpdatedColumns from '../../../Utils/getVisibilityUpdatedColumns';
import isStickyPositionSupported from '../../../Utils/isStickyPositionSupported';
import { getSelectedPresetId, isCustomPreset, isDefaultPreset, processPresets } from '../../../Utils/presetUtils';
import RowDensity, { optionsConfig } from './RowDensity';

const QUICK_PRESETS_GROUP_ID = 'quick-presets';
const ROW_DENSITY_GROUP_ID = 'row-density';

/**
 * @typedef {import('../../../GridTable').GridTableV2Props & {
 *   defaultOrderKeys?: string[]
 *   customizerShowFreezeMenuItem?: boolean
 *   customizerOnStickyItemChange?: (args: Object) => void
 *   customizerAlwaysVisibleColumnKeys?: string[]
 *   onHeaderMenuItemSelect?: (args: Object) => void
 *   headerHeight?: string | number
 *   rowDensity?: 'compact' | 'comfortable' | 'relaxed'
 *   reorderKeys?: string[]
 *   onDragEnd?: (args: { reorderKeys: string[], oldReorderKeys: string[] }) => void
 *   onColumnResize?: (args: Object) => void
 *   toolbarOptions?: Object
 *   showCustomizableOptions?: boolean
 *   footer?: () => ReactReactNode
 *   options?: {
 *     columnsCustomizer?: {
 *       customizerAlwaysVisibleColumnKeys?: string[]
 *       customizerOnCustomize?: (args: Object) => void
 *       customizerButton?: Object
 *       groups?: Array<Object>
 *       onItemSelect?: (args: Object) => void
 *       onGroupSelect?: (args: Object) => void
 *       onCollapseAll?: () => void
 *       onGroupCollapse?: (args: Object) => void
 *       onReorder?: (args: Object) => void
 *       onSearch?: (args: Object) => void
 *       onCustomizerClick?: () => void
 *       onSave?: (args: Object) => void
 *       onRestoreDefault?: () => void
 *       onClose?: () => void
 *     }
 *     rowDensity?: {
 *       defaultDensity?: 'compact' | 'comfortable' | 'relaxed'
 *       onOptionSelect?: (density: string) => void
 *     }
 *     businessOptions?: {
 *       options?: Array<Object>
 *       node?: any
 *       popperWidth?: number
 *       onBusinessOptionItemSelect?: (item: Object) => void
 *     }
 *     columnPresets?: {
 *       presets: Array<{ id: string, label: string, columnKeys?: string[] }>
 *       onPresetClick?: (args: { source: 'dropdown' | 'modal', presetId: string, label: string, columnKeys?: string[] }) => void
 *     }
 *   }
 * }} WithCustomizableOptionsProps
 */

const getColumnsWithCustomizableMenuItems = ({ columns, customizerAlwaysVisibleColumnKeys, freezeIndex, isMobile }) =>
    columns.map((col, index) => {
        const newCol = { ...col };
        let { headerMenuItems = [] } = newCol;
        headerMenuItems = headerMenuItems.filter(({ value: { type } = {} }) => type !== 'FREEZE');
        const customizableActionItems = [
            /**
             * In the 'checkStickyColumns' function, we stop the columns from becoming sticky in Mobile.
             * Therefore, we are also disabling the 'FREEZE' action here.
             */
            index === freezeIndex
                ? {
                      addSeparator: true,
                      ...(isMobile
                          ? { disabled: true, icon: 'fa-lock', label: 'Lock till this column' }
                          : { icon: 'fa-unlock', label: 'Unlock till this column' }),
                      value: { type: 'FREEZE', key: 'unfreeze' },
                  }
                : {
                      addSeparator: true,
                      ...(isMobile ? { disabled: true } : {}),
                      icon: 'fa-lock',
                      label: 'Lock till this column',
                      value: { type: 'FREEZE', key: 'freeze' },
                  },
            {
                ...(index <= freezeIndex || customizerAlwaysVisibleColumnKeys.includes(newCol.key)
                    ? { disabled: true }
                    : {}),
                icon: 'fa-solid fa-trash-can',
                label: 'Remove Column',
                value: { type: 'REMOVE', key: 'remove' },
            },
        ];

        /** Add Freeze/Unfreeze and Remove Column action */
        newCol.headerMenuItems = headerMenuItems.concat(customizableActionItems);

        return newCol;
    });

const NoColumnsUi = ({
    onCustomizerResetToDefault,
    handleCustomizerClick,
    customizerButton: { renderer, buttonText, className } = {},
}) => {
    return (
        <div
            className="txn--display-flex-column txn--flex-justify-center txn--flex-align-center"
            style={{ marginTop: '160px' }}>
            <img
                alt="no-result-found"
                src="https://cdn.tracxn.com/images/static/common/table-setting.svg"
                width={57}
                loading="lazy"
            />
            <div className="txn--margin-top-12 txn--font-medium" style={{ fontSize: '18px' }}>
                No Columns Selected
            </div>
            <p className="txn--text-subheading txn--text-center txn--margin-top-4">
                All columns are hidden. Use Customize Columns to select the ones you want to view.
            </p>
            <div className="txn--display-flex-row txn--flex-align-self-center txn--margin-top-8 ">
                <small
                    className="txn--text-body txn--cursor-pointer txn--text-color-curious-blue txn--display-flex-row txn--flex-align-center txn--margin-right-16 "
                    role="button"
                    tabIndex={0}
                    onClick={onCustomizerResetToDefault}
                    onKeyDown={e => {
                        if (e.which === 13) {
                            onCustomizerResetToDefault();
                        }
                    }}>
                    <i className="fa-solid fa-rotate-right txn--margin-right-8" /> Reset to Default Columns
                </small>
                {renderer ? (
                    renderer({
                        onClick: handleCustomizerClick,
                    })
                ) : (
                    <ButtonV2
                        className={className}
                        tabIndex={0}
                        onKeyDown={e => {
                            if (e.keyCode === 13) {
                                handleCustomizerClick();
                            }
                        }}
                        color="subtle"
                        onClick={handleCustomizerClick}
                        icon="fa fa-gears">
                        {buttonText || 'Customize columns'}
                    </ButtonV2>
                )}
            </div>
        </div>
    );
};

/**
 * HOC to add customizable columns options to GridTable
 * @param {React.ComponentType<WithCustomizableOptionsProps>} Child - Component to wrap
 * @returns {React.FC<WithCustomizableOptionsProps>} Enhanced component with customizable options
 */
function withCustomizableOptions(Child) {
    /**
     * @type {React.FC<WithCustomizableOptionsProps>}
     */
    const ColumnsCustomizer = React.memo(props => {
        const {
            columns: propsColumns,
            identifier: propIdentifier = null,
            options: {
                columnsCustomizer: {
                    customizerAlwaysVisibleColumnKeys = EMPTY_ARRAY,
                    customizerOnCustomize = EMPTY_FUNCTION,
                    customizerButton = {
                        className: 'txn--text-caption txn--text-color-dark-gray txn--white-space-nowrap',
                    },
                    groups,
                    onItemSelect,
                    onGroupSelect,
                    onCollapseAll,
                    onGroupCollapse,
                    onReorder,
                    onSearch,
                    onCustomizerClick = EMPTY_FUNCTION,
                    onSave = EMPTY_FUNCTION,
                    onRestoreDefault = EMPTY_FUNCTION,
                    onClose = EMPTY_FUNCTION,
                } = {},
                rowDensity: { defaultDensity = 'comfortable', onOptionSelect = EMPTY_FUNCTION } = {},
                businessOptions: {
                    options: businessOptions = EMPTY_ARRAY,
                    node: businessOptionNode = EMPTY_FUNCTION,
                    popperWidth = 200,
                    onBusinessOptionItemSelect = EMPTY_FUNCTION,
                } = {},
                columnPresets: { presets = EMPTY_ARRAY, onPresetClick = EMPTY_FUNCTION } = EMPTY_OBJECT,
            } = {},
            rows,
            defaultOrderKeys = EMPTY_ARRAY,
            customizerShowFreezeMenuItem = true,
            useWindowSticky = false,
            stickyHeaderTopOffset = 0,
            stickyHeaderPaddingStyles = EMPTY_OBJECT,
            onHeaderMenuItemSelect = EMPTY_FUNCTION,
            onDragEnd = EMPTY_FUNCTION,
            customizerOnStickyItemChange = EMPTY_FUNCTION,
            slim = false,
            toolbarOptions = EMPTY_OBJECT,
        } = props;

        const { client: { isMobile = false } = {}, options = {}, ...tableProps } = props;
        const identifier = useMemo(() => propIdentifier || getId(), [propIdentifier]);

        const [reorderKeys, setReorderKeys] = useState(() => {
            return removeDuplicates(
                propsColumns
                    .filter(c => !c.hidden)
                    .map(c => c.key)
                    .concat(customizerAlwaysVisibleColumnKeys),
            );
        });
        const [showColumnsCustomizer, setShowColumnsCustomizer] = useState(false); // Determines if the ListCustomizer modal should be rendered (e.g., when no columns are selected or on mobile, where it's not in the toolbar)
        const [modalState, setModalState] = useState(false); // Controls whether the ListCustomizer modal is open or closed
        const [customized, setCustomized] = useState(false);
        const [freezeIndex, setFreezeIndex] = useState(() =>
            getLastStickyIndex(getOrderedColumns(propsColumns, reorderKeys)),
        );
        const [frozenKeys, setFrozenKeys] = useState(() => getFrozenKeys(propsColumns, reorderKeys, freezeIndex));
        const [rowDensity, setRowDensity] = useState(defaultDensity);
        const [isToolbarDropdownOpened, setIsToolbarDropdownOpened] = useState(false);
        const [alwaysVisibleKeys, setAlwaysVisibleKeys] = useState(customizerAlwaysVisibleColumnKeys);
        const prevColumnsRef = useRef(propsColumns);

        useEffect(() => {
            if (!isEqual(alwaysVisibleKeys, customizerAlwaysVisibleColumnKeys)) {
                const newReorderKeys = removeDuplicates(
                    (defaultOrderKeys || reorderKeys)
                        .filter(k => !alwaysVisibleKeys.includes(k))
                        .concat(customizerAlwaysVisibleColumnKeys),
                );
                setAlwaysVisibleKeys(customizerAlwaysVisibleColumnKeys);
                setReorderKeys(newReorderKeys);
            }
        }, [customizerAlwaysVisibleColumnKeys]);

        useEffect(() => {
            const prevColumns = prevColumnsRef.current;
            const { updatedReorderKeys, newColumnsKeys } = getUpdatedKeys({
                prevColumns,
                nextColumns: propsColumns,
                reorderKeys,
            });
            if (newColumnsKeys.length || !isEqual(reorderKeys, updatedReorderKeys)) {
                setReorderKeys(updatedReorderKeys.concat(newColumnsKeys));
            }
            prevColumnsRef.current = propsColumns;
        }, [propsColumns]);

        useEffect(() => {
            if (customized) setCustomized(false);
        }, [customized]);

        const onReorderKeysUpdate = useCallback(updatedOrderedKeys => {
            setReorderKeys(updatedOrderedKeys);
        }, []);

        const handleHeaderMenuItemSelect = useCallback(
            ({
                item,
                headerCell,
                headerCellIndex,
                columns: cols,
                oldReorderKeys,
                reorderKeys: incomingReorderKeys,
            }) => {
                const { value: { type: itemType, key: itemKey } = {} } = item;
                const { key } = headerCell;
                const currentColumns = getOrderedColumns(propsColumns, reorderKeys);
                if (itemType === 'FREEZE') {
                    const oldFreezeIndex = freezeIndex;
                    const newFreezeIndex = itemKey === 'freeze' ? currentColumns.findIndex(c => c.key === key) : -1;
                    const newFrozenKeys = getFrozenKeys(propsColumns, reorderKeys, newFreezeIndex);
                    setFreezeIndex(newFreezeIndex);
                    setFrozenKeys(newFrozenKeys);
                    customizerOnStickyItemChange({
                        stickyIndex: newFreezeIndex,
                        oldStickyIndex: oldFreezeIndex,
                        stickyItem: currentColumns[newFreezeIndex],
                        oldStickyItem: currentColumns[oldFreezeIndex],
                    });
                    return;
                }
                if (itemType === 'REMOVE') {
                    const updatedReorderKeys = reorderKeys.filter(colKey => colKey !== key);
                    onReorderKeysUpdate(updatedReorderKeys);
                    onHeaderMenuItemSelect({
                        item,
                        headerCell,
                        headerCellIndex,
                        columns: getVisibilityUpdatedColumns(cols, updatedReorderKeys),
                    });
                    return;
                }
                if (itemType === 'MOVE') {
                    onHeaderMenuItemSelect({ item, headerCell, oldReorderKeys, reorderKeys: incomingReorderKeys });
                    return;
                }
                onHeaderMenuItemSelect({ item, headerCell, headerCellIndex, columns: cols });
            },
            [
                customizerOnStickyItemChange,
                freezeIndex,
                onHeaderMenuItemSelect,
                propsColumns,
                reorderKeys,
                onReorderKeysUpdate,
            ],
        );

        const handleCustomizerOnCustomize = useCallback(
            ({
                selectedKeys,
                reorderKeys: newReorderKeys,
                oldSelectedKeys,
                oldReorderKeys,
                isReset,
                isSaved,
                customized: isCustomized,
            }) => {
                let newFreezeIndex = freezeIndex;
                let newFrozenKeys = frozenKeys;
                if (isReset) {
                    newFreezeIndex = getLastStickyIndex(getOrderedColumns(propsColumns, newReorderKeys));
                    newFrozenKeys = getFrozenKeys(propsColumns, newReorderKeys, newFreezeIndex);
                }
                setReorderKeys(newReorderKeys);
                setCustomized(isCustomized);
                setFreezeIndex(newFreezeIndex);
                setFrozenKeys(newFrozenKeys);
                customizerOnCustomize({
                    selectedKeys,
                    reorderKeys: newReorderKeys,
                    oldSelectedKeys,
                    oldReorderKeys,
                    freezeIndex: newFreezeIndex,
                    isReset,
                    isSaved,
                });
            },
            [customizerOnCustomize, freezeIndex, frozenKeys, propsColumns],
        );

        const handleDragEnd = useCallback(
            event => {
                setReorderKeys(event.reorderKeys);
                onDragEnd(event);
            },
            [onDragEnd],
        );

        const onCustomizerClose = useCallback(({ reason }) => {
            setShowColumnsCustomizer(false);
            setModalState(false);
            onClose({ reason });
        }, []);

        const handleOnSave = useCallback(
            values => {
                onSave(values);
                handleCustomizerOnCustomize(values);
            },
            [handleCustomizerOnCustomize],
        );

        const handleOnReset = useCallback(
            values => {
                onRestoreDefault();
                handleCustomizerOnCustomize({ ...values, isSaved: true });
                onCustomizerClose({ reason: 'RESET' });
            },
            [handleCustomizerOnCustomize],
        );

        const onCustomizerResetToDefault = useCallback(() => {
            setReorderKeys(
                removeDuplicates(
                    propsColumns
                        .filter(item => !item.hidden)
                        .map(item => item.key)
                        .concat(defaultOrderKeys)
                        .concat(customizerAlwaysVisibleColumnKeys),
                ),
            );
            onRestoreDefault();
        }, [propsColumns]);

        const openColumnsCustomizerModal = useCallback(() => {
            setModalState(true);
            onCustomizerClick();
        }, []);

        const handleCustomizerClick = useCallback(() => {
            setShowColumnsCustomizer(true);
            openColumnsCustomizerModal();
        }, [openColumnsCustomizerModal]);

        const processedPresets = useMemo(
            () =>
                processPresets({
                    presets,
                    alwaysVisibleKeys: customizerAlwaysVisibleColumnKeys,
                    defaultOrderKeys,
                    showCustomOption: !!options?.columnsCustomizer,
                }),
            [presets, customizerAlwaysVisibleColumnKeys, defaultOrderKeys, options?.columnsCustomizer],
        );

        const selectedPresetId = useMemo(() => {
            if (!processedPresets.length) return undefined;
            return getSelectedPresetId({ reorderKeys, presets: processedPresets });
        }, [reorderKeys, processedPresets]);

        const modalPresets = useMemo(
            () => processedPresets.filter(({ id }) => !isDefaultPreset(id) && !isCustomPreset(id)),
            [processedPresets],
        );

        const handleModalPresetSelect = useCallback(preset => {
            const { id: presetId, label, columnKeys = [] } = preset;
            onPresetClick({ source: 'modal', presetId, label, columnKeys });
        }, []);

        const handlePresetSelect = useCallback(
            key => {
                const preset = processedPresets.find(({ id }) => id === key);
                if (!preset) {
                    return;
                }
                const { id, label, columnKeys = [] } = preset;

                if (isCustomPreset(id)) {
                    if (isMobile) {
                        handleCustomizerClick();
                    } else {
                        openColumnsCustomizerModal();
                    }
                    onPresetClick({ source: 'dropdown', presetId: id, label, columnKeys });
                    return;
                }

                if (columnKeys.length) {
                    setReorderKeys(columnKeys);
                }

                onPresetClick({ source: 'dropdown', presetId: id, label, columnKeys });
            },
            [processedPresets, isMobile, handleCustomizerClick, openColumnsCustomizerModal],
        );

        const handleOptionSelect = useCallback(
            value => {
                const newRowDensity = slim ? 'compact' : value;
                setRowDensity(newRowDensity);
                onOptionSelect(newRowDensity);
            },
            [onOptionSelect, slim],
        );

        const handleItemSelect = useCallback(
            item => {
                const { value: { type: itemType, key: itemKey } = {} } = item;
                if (itemType === 'PRESET') {
                    handlePresetSelect(itemKey);
                    return;
                }
                if (itemType === 'CUSTOMIZE' && itemKey === 'columnsCustomizer') {
                    handleCustomizerClick();
                    return;
                }
                if (itemType === 'ROW_DENSITY') {
                    handleOptionSelect(itemKey);
                    return;
                }
                onBusinessOptionItemSelect(item);
            },
            [handleOptionSelect, onBusinessOptionItemSelect, handlePresetSelect],
        );

        const columns = useMemo(() => {
            if (isStickyPositionSupported && !customizerShowFreezeMenuItem) return propsColumns;
            const stickyColumns = checkStickyColumns(
                getOrderedColumns(propsColumns, reorderKeys).map(c => ({ ...c, sticky: false })),
                freezeIndex,
            );
            if (!isStickyPositionSupported) return stickyColumns;
            return getColumnsWithCustomizableMenuItems({
                columns: stickyColumns,
                customizerAlwaysVisibleColumnKeys: alwaysVisibleKeys,
                freezeIndex,
                isMobile,
            });
        }, [propsColumns, reorderKeys, isStickyPositionSupported, freezeIndex, alwaysVisibleKeys, isMobile]);

        const childProps = useMemo(() => {
            return {
                rows,
                identifier,
                ...(customizerShowFreezeMenuItem ? { onHeaderMenuItemSelect: handleHeaderMenuItemSelect } : {}),
            };
        }, [rows, identifier, customizerShowFreezeMenuItem, handleHeaderMenuItemSelect]);

        const optionsMapper = useMemo(
            () => ({
                columnsCustomizer: args => (
                    <ListCustomizer
                        {...args}
                        controlled
                        key="columnsCustomizer"
                        modalState={modalState}
                        list={getVisibilityUpdatedColumns(propsColumns, reorderKeys)}
                        reorderKeys={reorderKeys}
                        onCustomize={handleCustomizerOnCustomize}
                        alwaysVisibleKeys={customizerAlwaysVisibleColumnKeys}
                        buttonText="Customize Columns"
                        featureName="Columns"
                        frozenKeys={frozenKeys}
                        onCustomizerClick={openColumnsCustomizerModal}
                        defaultOrderKeys={defaultOrderKeys}
                        customizerButton={customizerButton}
                        groups={groups}
                        onItemSelect={onItemSelect}
                        onGroupSelect={onGroupSelect}
                        onCollapseAll={onCollapseAll}
                        onGroupCollapse={onGroupCollapse}
                        onReorder={onReorder}
                        onClose={onCustomizerClose}
                        onSearch={onSearch}
                        onRestoreDefault={handleOnReset}
                        onSave={handleOnSave}
                        presets={modalPresets}
                        onPresetSelect={handleModalPresetSelect}
                    />
                ),
                rowDensity: (
                    <RowDensity
                        key="rowDensity"
                        selectedValue={slim ? 'compact' : rowDensity}
                        onOptionSelect={handleOptionSelect}
                    />
                ),
            }),
            [
                modalState,
                propsColumns,
                reorderKeys,
                handleCustomizerOnCustomize,
                customizerAlwaysVisibleColumnKeys,
                frozenKeys,
                defaultOrderKeys,
                customizerButton,
                groups,
                onItemSelect,
                onGroupSelect,
                onCollapseAll,
                onGroupCollapse,
                onReorder,
                onSearch,
                onCustomizerClose,
                handleOnReset,
                handleOnSave,
                slim,
                rowDensity,
                handleOptionSelect,
                openColumnsCustomizerModal,
                modalPresets,
                handleModalPresetSelect,
            ],
        );

        const columnPresetsOptions = useMemo(() => {
            const quickPresets = processedPresets.length
                ? [
                      {
                          id: QUICK_PRESETS_GROUP_ID,
                          isSelectable: false,
                          label: 'Quick Presets',
                          parentKey: null,
                      },
                      ...processedPresets.map(preset => ({
                          ...(preset.id === selectedPresetId ? { active: true } : {}),
                          label: (
                              <span className="txn--display-flex-row txn--flex-align-center txn--flex-1">
                                  {preset.label}
                              </span>
                          ),
                          parentKey: QUICK_PRESETS_GROUP_ID,
                          value: { type: 'PRESET', key: preset.id },
                      })),
                  ]
                : [];
            const customizeColumn = options?.columnsCustomizer
                ? [
                      {
                          addSeparator: !!quickPresets.length,
                          active: false,
                          icon: 'fa-gears',
                          label: 'Customize Column',
                          parentKey: null,
                          value: { type: 'CUSTOMIZE', key: 'columnsCustomizer' },
                      },
                  ]
                : [];
            return [...quickPresets, ...customizeColumn].filter(Boolean);
        }, [processedPresets, selectedPresetId, options?.columnsCustomizer]);

        const rowDensityOptions = useMemo(() => {
            return options?.rowDensity
                ? [
                      {
                          addSeparator: true,
                          id: ROW_DENSITY_GROUP_ID,
                          isSelectable: false,
                          label: 'Row Density',
                          parentKey: null,
                          value: { type: 'ROW_DENSITY', key: 'rowDensity' },
                      },
                      ...optionsConfig.map(item => {
                          const { icon, text } = item;
                          const key = text.toLowerCase();
                          return {
                              ...(key === rowDensity ? { active: true } : {}),
                              label: (
                                  <span className="txn--display-flex-row txn--flex-align-center txn--flex-1">
                                      {icon}
                                      {text}
                                  </span>
                              ),
                              parentKey: ROW_DENSITY_GROUP_ID,
                              value: { type: 'ROW_DENSITY', key },
                          };
                      }),
                  ]
                : [];
        }, [options?.rowDensity, rowDensity]);

        const dropdownOptions = useMemo(
            () => [...columnPresetsOptions, ...rowDensityOptions, ...businessOptions],
            [columnPresetsOptions, rowDensityOptions, businessOptions],
        );

        const activeDropdownItems = useMemo(() => dropdownOptions.filter(item => item.active), [dropdownOptions]);

        const customizableOptionsRender = useMemo(
            () =>
                isMobile ? (
                    <IconDropdownComponent
                        categorySelectable
                        className={clsx(
                            'comp--gridtable__toolbar-dropdown',
                            'txn--full-height',
                            'txn--text-caption txn--text-color-dark-gray',
                            isToolbarDropdownOpened && 'comp--gridtable__toolbar-dropdown--opened',
                        )}
                        defaultSelected={activeDropdownItems}
                        dropdownAnchor={
                            <>
                                Actions <i className="fa fa-chevron-down" />
                            </>
                        }
                        isGrouped
                        onItemSelect={handleItemSelect}
                        options={dropdownOptions}
                        placement="bottom-start"
                        popperProps={{
                            popupClassName: 'comp--gridtable__dropdown-popper txn--border-radius',
                            onToggle: () => setIsToolbarDropdownOpened(v => !v),
                        }}
                        slimIcon
                        width={popperWidth}
                    />
                ) : (
                    <>
                        {processedPresets.length ? (
                            <ColumnPresets
                                key="columnPresets"
                                presets={processedPresets}
                                selectedPresetId={selectedPresetId}
                                onPresetSelect={handlePresetSelect}
                            />
                        ) : null}
                        {options?.columnsCustomizer ? optionsMapper.columnsCustomizer() : null}
                        {options?.rowDensity ? optionsMapper.rowDensity : null}
                        {businessOptionNode}
                    </>
                ),
            [
                isMobile,
                isToolbarDropdownOpened,
                dropdownOptions,
                handleItemSelect,
                popperWidth,
                options,
                optionsMapper,
                businessOptionNode,
                processedPresets,
                selectedPresetId,
                handlePresetSelect,
            ],
        );

        const tableStickyHeaderTopOffset = useMemo(
            () => (useWindowSticky ? stickyHeaderTopOffset + 31 : stickyHeaderTopOffset),
            [useWindowSticky, stickyHeaderTopOffset],
        );

        const filteredReorderKeys = useMemo(() => reorderKeys.filter(Boolean), [reorderKeys]);

        return (
            <>
                {columns.length > 0 ? (
                    <Child
                        {...tableProps}
                        {...childProps}
                        columns={columns}
                        rowDensity={rowDensity}
                        reorderKeys={filteredReorderKeys}
                        onReorderKeysUpdate={onReorderKeysUpdate}
                        onDragEnd={handleDragEnd}
                        tableOuterBorderStyle={{ withColumnsCustomizer: true }}
                        stickyHeaderTopOffset={
                            tableStickyHeaderTopOffset + (stickyHeaderPaddingStyles?.paddingTop || 0)
                        }
                        stickyHeaderPaddingStyles={stickyHeaderPaddingStyles}
                        toolbarOptions={{
                            ...toolbarOptions,
                            withCustomizableOptions: customizableOptionsRender,
                        }}
                    />
                ) : (
                    <NoColumnsUi
                        onCustomizerResetToDefault={onCustomizerResetToDefault}
                        customizerButton={customizerButton}
                        handleCustomizerClick={handleCustomizerClick}
                    />
                )}
                {showColumnsCustomizer ? optionsMapper.columnsCustomizer({ defaultOpen: modalState }) : null}
            </>
        );
    });

    return props => (
        <ClientProperties>
            <ColumnsCustomizer {...props} />
        </ClientProperties>
    );
}

export default withCustomizableOptions;
