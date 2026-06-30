import { useCallback, useEffect, useState } from 'react';
import { EMPTY_FUNCTION, EMPTY_OBJECT } from '../../../../../constant';
import useStateWithCallback from '../../../../../hooks/useStateWithCallback';
import '../../../../../stylesheets/GridTableV2/HOC/withCheckbox.scss';
import GroupedRadioOrCheckboxesV2 from '../../../../GroupedRadioOrCheckboxesV2';
import IconDropdownComponent from '../../../../IconDropdownComponent';
import TooltipV2 from '../../../../TooltipV2';
import ClientProperties from '../../../../Utils/ClientProperties';
import clsx from '../../../../Utils/functions/clsx';
import DefaultHeaderCellRenderer from '../../../Utils/DefaultHeaderCellRenderer';
import CheckboxRowRenderer from './checkboxRowRenderer';

/**
 * @typedef {import('../../../GridTable').GridTableV2Props & {
 *   onSelectRow?: (row: Object, selectedRows: Object[], event: Event) => void
 *   onSelectAll?: (selectedAll: boolean, event: Event) => void
 *   selectedAll?: boolean
 *   disabledSelectAll?: boolean
 *   tooltip?: string
 *   toolbarOptions?: Object
 *   options?: {
 *     bulkActions?: {
 *       options?: Array<Object>
 *       onBulkActionItemSelect?: (item: Object) => void
 *       node?: any
 *       popperWidth?: number
 *     }
 *   }
 * }} WithCheckboxProps
 */

/**
 * withCheckbox
 *
 * Display table first column with checkbox
 *
 * Modifies column `rowCellRenderer` with custom `rowCellRenderer`(also renders original one inside it),
 * which displays the checkbox in first column rows and header
 * @param {React.ComponentType<WithCheckboxProps>} Child - Component to wrap
 * @returns {React.FC<WithCheckboxProps>} Enhanced component with checkboxes
 */

const checkboxRowCellRenderer = (props, RowCellRenderer, { onSelectRow } = {}) => {
    const {
        row: { id: rowId = '', rowConfig: { selected = false, checkbox: { disabled = false } } = {} } = {},
        addOn = [],
        rowIndex,
        rowCell,
        headerCell: { rowCellLayout = {}, key = '' } = {},
    } = props;

    const node = (
        <GroupedRadioOrCheckboxesV2
            name={`${rowId}_${rowIndex}_checkbox`}
            disabled={disabled}
            onChange={event => {
                onSelectRow(rowIndex, event);
            }}
            type="checkbox"
            spanClassName="txn--margin-right-clear"
            isControlled
            isChecked={() => selected}
            options={[{ label: '', value: rowId }]}
            key={`${key}_${rowIndex}_checkbox`}
        />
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

function checkboxHeaderCellRenderer(props, HeaderCellRenderer) {
    const { addOn = [], headerCell: { headerCellLayout = {}, name = '', key } = {}, slim } = props;

    return HeaderCellRenderer ? (
        <HeaderCellRenderer {...props} addOn={[...addOn]} key={`${key}_header`} />
    ) : (
        <p className="txn--display-flex-row" title={name} key={`${key}_header`}>
            {addOn}
            <DefaultHeaderCellRenderer slim={slim} name={name} truncateText={headerCellLayout.truncateText} />
        </p>
    );
}
const getColumnsWithCheckboxFormatter = (
    columns = [],
    { onSelectRow, onSelectAll, selectedAll, disabledSelectAll, tooltip },
) => {
    const firstVisibleColumn = columns.findIndex(c => !c.hidden);
    return columns.map((c, i) =>
        i === firstVisibleColumn
            ? {
                  ...c,
                  rowCellRenderer: props => checkboxRowCellRenderer(props, c.rowCellRenderer, { onSelectRow }),
                  headerCellRenderer: props =>
                      checkboxHeaderCellRenderer(props, c.headerCellRenderer, {
                          onSelectAll,
                          selectedAll,
                          disabledSelectAll,
                          tooltip,
                      }),
              }
            : c,
    );
};

const getSelectedRows = (rows = []) => rows.filter(({ rowConfig: { selected = false } = {} } = {}) => selected);

const getLabelText = ({ partiallyChecked, selectedAll }) => {
    if (partiallyChecked && !selectedAll) return `${partiallyChecked} Selected`;
    return selectedAll ? 'All Selected' : 'Select All';
};

function withCheckbox(Child) {
    /**
     * @type {React.FC<WithCheckboxProps>}
     */
    const CheckboxTable = props => {
        const {
            totalRows = 0,
            selectedAll: propSelectedAll = false,
            columns: propColumns = [],
            rows: propRows = [],
            onSelectRow: onSelectRowCallback = EMPTY_FUNCTION,
            onSelectAll: onSelectAllCallback = EMPTY_FUNCTION,
            disabledSelectAll = false,
            tooltip = '',
            options: {
                bulkActions: {
                    options: bulkActionOptions,
                    onBulkActionItemSelect = () => {},
                    node: bulkActionNode = undefined,
                    popperWidth = 200,
                } = {},
            } = {},
            toolbarOptions = EMPTY_OBJECT,
            ...restProps
        } = props;

        const { client: { isMobile = false } = {} } = restProps;
        const [selectedAll, setSelectedAll] = useStateWithCallback(propSelectedAll);
        const [rows, setRows] = useState([]);
        const [partiallyChecked, setPartiallyChecked] = useState(0);
        const [isToolbarDropdownOpened, setIsToolbarDropdownOpened] = useState(false);

        const onSelectRow = useCallback((rowIndex, event) => {
            const { target: { checked = false } = {} } = event;

            setRows(currentRows => {
                const updatedRows = currentRows.map((row, idx) => {
                    const { rowConfig: { selected: currentSelected } = {} } = row;
                    if (rowIndex === idx) {
                        const updatedRow = row;
                        updatedRow.rowConfig.selected = !currentSelected;
                        return {
                            ...updatedRow,
                        };
                    }
                    return row;
                });
                onSelectRowCallback(updatedRows[rowIndex], getSelectedRows(updatedRows), event);
                setPartiallyChecked(currCount => {
                    let count = currCount;

                    if (checked) count += 1;
                    else count -= 1;

                    return count;
                });

                return updatedRows;
            });
        }, []);

        const onSelectAll = useCallback(
            event => {
                const { target: { checked = false } = {} } = event;

                setSelectedAll(!selectedAll, currentValue => {
                    setRows(currentRows => {
                        const updatedRows = currentRows.map(row => {
                            const updatedRow = row;
                            const { rowConfig: { checkbox = {} } = {} } = updatedRow;
                            updatedRow.rowConfig.selected = currentValue;
                            updatedRow.rowConfig.checkbox = { ...checkbox, disabled: currentValue };
                            return {
                                ...updatedRow,
                            };
                        });
                        return updatedRows;
                    });
                    onSelectAllCallback(currentValue, event);
                });
                setPartiallyChecked(checked ? rows.length : 0);
            },

            [selectedAll],
        );

        const [columns, setColumns] = useState(
            getColumnsWithCheckboxFormatter(propColumns, {
                onSelectRow,
                selectedAll,
                onSelectAll,
                disabledSelectAll,
                tooltip,
            }),
        );

        useEffect(() => {
            setRows((currentRows = []) => {
                let count = 0;

                (propRows || []).forEach((row, idx) => {
                    const { rowConfig: { selected = false } = {}, rowConfig = {} } = row;
                    const { rowConfig: { selected: currentSelected = false } = {} } = currentRows[idx] || {};

                    const isSelected = selectedAll || currentSelected || selected;

                    if (isSelected) count += 1;

                    // Keep the reference of the row to prevent infinite scroll re-render
                    Object.assign(row, {
                        rowConfig: { ...rowConfig, selected: isSelected, checkbox: { disabled: selectedAll } },
                    });
                });
                setPartiallyChecked(count);

                return propRows;
            });
        }, [propRows]);

        useEffect(() => {
            setColumns(
                getColumnsWithCheckboxFormatter(propColumns, {
                    onSelectRow,
                    selectedAll,
                    onSelectAll,
                    disabledSelectAll,
                    tooltip,
                }),
            );
        }, [propColumns, onSelectRow, selectedAll, onSelectAll, disabledSelectAll, tooltip]);

        const getRowRenderer = useCallback(args => <CheckboxRowRenderer {...args} />, []);

        const firstVisibleColumnKey = propColumns?.find(c => !c.hidden).key;

        const checkboxNode = (
            <GroupedRadioOrCheckboxesV2
                name={`${firstVisibleColumnKey}_checkbox`}
                onChange={onSelectAll}
                type="checkbox"
                className="comp--gridtable__select-all"
                labelClassName={clsx(
                    'comp--gridtable__select-all__label',
                    (selectedAll || partiallyChecked) && 'comp--gridtable__select-all__label--700',
                    'txn--text-color-dark-gray',
                )}
                spanClassName="txn--margin-right-clear"
                isControlled
                isChecked={() => selectedAll}
                options={[
                    {
                        label: getLabelText({ partiallyChecked, selectedAll }),
                        value: firstVisibleColumnKey,
                    },
                ]}
                disabled={disabledSelectAll}
                isPartiallyChecked={partiallyChecked && !selectedAll}
            />
        );

        const bulkActionRender = isMobile ? (
            <IconDropdownComponent
                autoUnselect
                className={clsx(
                    'comp--gridtable__toolbar-dropdown',
                    'txn--full-height',
                    'txn--text-caption txn--text-color-dark-gray',
                    isToolbarDropdownOpened && 'comp--gridtable__toolbar-dropdown--opened',
                )}
                dropdownAnchor={
                    <>
                        Bulk Action <i className="fa fa-chevron-down" />
                    </>
                }
                onItemSelect={onBulkActionItemSelect}
                options={bulkActionOptions}
                placement="bottom-start"
                popperProps={{
                    popupClassName: 'comp--gridtable__dropdown-popper txn--border-radius',
                    onToggle: () => setIsToolbarDropdownOpened(!isToolbarDropdownOpened),
                }}
                slimIcon
                width={popperWidth}
            />
        ) : (
            bulkActionNode
        );

        const checkboxOptionsRender = (
            <>
                {disabledSelectAll && tooltip ? (
                    <TooltipV2 placement="right" overlayContent={tooltip}>
                        <span>{checkboxNode}</span>
                    </TooltipV2>
                ) : (
                    checkboxNode
                )}
                {selectedAll || partiallyChecked ? bulkActionRender : null}
            </>
        );

        return (
            <Child
                {...props}
                columns={columns}
                rowRenderer={getRowRenderer}
                totalRows={totalRows || propRows.length}
                rows={rows}
                toolbarOptions={{
                    ...toolbarOptions,
                    withCheckbox: checkboxOptionsRender,
                }}
                selectedAll={selectedAll}
                showCustomizableOptions={!(selectedAll || partiallyChecked)}
            />
        );
    };

    return props => (
        <ClientProperties>
            <CheckboxTable {...props} />
        </ClientProperties>
    );
}

export default withCheckbox;
