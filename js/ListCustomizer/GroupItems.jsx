import { useEffect, useMemo, useState, useCallback } from 'react';
import { isFunction, removeDuplicates } from '@tracxn/utils';
import debounce from 'lodash/debounce';
import InputV2 from '../InputV2/Input';
import InputWithIconV2 from '../InputWithIconV2';
import LabelV2 from '../LabelV2';
import GroupedRadioOrCheckboxesV2 from '../GroupedRadioOrCheckboxesV2/index';
import Panel from '../Panel';
import { ButtonV2WithoutStyles as UnstyledButton } from '../ButtonV2';
import SEARCH_EMPTY_STATE_DEFAULT from './constants';
import { EMPTY_ARRAY, EMPTY_FUNCTION, EMPTY_OBJECT } from '../../constant';
import ListCustomizerPresets from './ListCustomizerPresets';

const EmptyResultsRenderer = ({
    tabData: {
        emptyResults: {
            title = SEARCH_EMPTY_STATE_DEFAULT.title,
            imageUrl = SEARCH_EMPTY_STATE_DEFAULT.imageUrl,
        } = EMPTY_OBJECT,
    } = EMPTY_OBJECT,
}) => {
    return (
        <div className="txn--flex-1 txn--display-flex-column txn--flex-justify-center txn--flex-align-center txn--margin-vertical-16">
            <img alt="no-result-found" src={imageUrl} width={100} loading="lazy" />
            <div className="txn--margin-top-12 txn--font-14 txn--font-medium">{title}</div>
        </div>
    );
};

const GroupHeader = ({ groupId, groupName = '', isGroupSelected, onGroupSelection, isPartiallyChecked, disabled }) => {
    return (
        <div
            role="none"
            className="txn--display-flex-row txn--flex-align-center"
            onClick={e => {
                e.stopPropagation();
            }}>
            <InputV2
                size="md"
                type="checkbox"
                id={`group-${groupName}`}
                onChange={e => {
                    e.stopPropagation();
                    onGroupSelection(e.target.checked, groupId);
                }}
                checked={isGroupSelected}
                isPartiallyChecked={isPartiallyChecked}
                disabled={disabled}
            />
            <LabelV2 size="md" label={groupName} htmlFor={`group-${groupName}`} spanClassName="txn--font-medium" />
        </div>
    );
};

const GroupedSearchableMultiSelect = ({
    tabData = EMPTY_OBJECT,
    currentSelections = EMPTY_ARRAY,
    onUpdateSelections,
    setCurrentSelections,
    setCurrentReorderKeys,
    containerStyles = EMPTY_OBJECT,
    placeholder = 'Search',
    listConfig = EMPTY_OBJECT,
    groups,
    list,
    bannerNode,
    presets = EMPTY_ARRAY,
    onPresetClick = EMPTY_FUNCTION,
    onItemSelect = EMPTY_FUNCTION,
    onCollapseAll = EMPTY_FUNCTION,
    onGroupSelect = EMPTY_FUNCTION,
    onGroupCollapse = EMPTY_FUNCTION,
    onSearch = EMPTY_FUNCTION,
}) => {
    const [searchInput, setSearchInput] = useState('');
    const [collapseAll, setCollapseAll] = useState(false);

    useEffect(() => {
        if (onSearch && searchInput.trim().length) {
            onSearch();
        }
    }, [searchInput, onSearch]);

    const debouncedSetSearchTerm = useCallback(
        debounce(val => setSearchInput(val), 200),
        [],
    );

    const groupedOptionsList = useMemo(() => {
        return list.reduce((groupListMap, item) => {
            const { frozen, alwaysVisible } = listConfig[item?.key] || {};
            const { groupId, name: itemName = '', disabled = false, defaultChecked = false, addOnNode } = item;
            if (!searchInput || itemName.toLowerCase().includes(searchInput.toLowerCase())) {
                if (!groupListMap[groupId]) {
                    // eslint-disable-next-line no-param-reassign
                    groupListMap[groupId] = {
                        groupName: groups.find(group => group.id === groupId)?.name,
                        optionsList: [],
                    };
                }
                groupListMap[groupId].optionsList.push({
                    value: item.key,
                    title: itemName,
                    label: (
                        <div className="txn--display-flex-row txn--flex-align-center">
                            <div className="txn--text-truncate txn--width-auto">{itemName}</div>
                            <div className="txn--margin-left-4">{addOnNode}</div>
                        </div>
                    ),
                    disabled: alwaysVisible || frozen || disabled,
                    defaultChecked,
                    groupId,
                });
            }
            return groupListMap;
        }, {});
    }, [list, searchInput, listConfig, groups]);

    const handleCollapseAll = useCallback(() => {
        setCollapseAll(prev => {
            const next = !prev;
            if (isFunction(onCollapseAll)) onCollapseAll(next);
            return next;
        });
    }, [onCollapseAll]);

    // Handle group-level selection
    const handleGroupSelection = useCallback(
        (checked, groupId) => {
            const options = groupedOptionsList[groupId]?.optionsList || [];

            if (checked) {
                const keysToAdd = options.map(item => item.value);
                setCurrentSelections(prev => removeDuplicates([...prev, ...keysToAdd]));
                setCurrentReorderKeys(prev => removeDuplicates([...prev, ...keysToAdd]));
            } else {
                setCurrentSelections(prev =>
                    prev.filter(
                        item => !options.some(opt => opt.groupId === groupId && opt.value === item && !opt.disabled),
                    ),
                );
                setCurrentReorderKeys(prev =>
                    prev.filter(
                        item => !options.some(opt => opt.groupId === groupId && opt.value === item && !opt.disabled),
                    ),
                );
            }
            if (isFunction(onGroupSelect)) {
                onGroupSelect({ groupId, checked });
            }
        },

        [groupedOptionsList, setCurrentSelections, setCurrentReorderKeys],
    );

    return (
        <div
            style={containerStyles}
            className="txn--padding-16 txn--display-flex-column txn--overflow-y-auto comp--searchable-multiselect">
            {/* Banner node */}
            {bannerNode && <div className="txn--margin-bottom-16">{bannerNode}</div>}
            {/* Search input */}
            <InputWithIconV2
                type="text"
                size="sm"
                placeholder={placeholder}
                defaultValue={searchInput}
                className="txn--margin-bottom-8"
                onChange={({ target: { value = '' } = {} } = {}) => debouncedSetSearchTerm(value)}
            />
            <ListCustomizerPresets className="txn--margin-bottom-8" presets={presets} onPresetClick={onPresetClick} />
            {searchInput.trim() && !Object.keys(groupedOptionsList).length ? (
                <EmptyResultsRenderer tabData={tabData} />
            ) : (
                <div className="txn--flex-1 txn--margin-top-8">
                    {/* Collapsible panel */}
                    <div className="txn--font-12 txn--text-right">
                        <UnstyledButton
                            type="button"
                            className="txn--font-12 txn--cursor-pointer txn--text-color-curious-blue"
                            onClick={handleCollapseAll}>
                            {collapseAll ? 'Expand All [+]' : 'Collapse All [-]'}
                        </UnstyledButton>
                    </div>
                    {groups.map(({ id, name }) => {
                        const optionsList = groupedOptionsList[id]?.optionsList || [];
                        if (optionsList.length === 0) return null;
                        const isGroupSelected = optionsList.every(option => currentSelections.includes(option.value));
                        const isPartiallyChecked = optionsList.some(option => currentSelections.includes(option.value));
                        const isGroupDisabled = optionsList.every(option => option.disabled);
                        return (
                            <Panel
                                slim
                                compact
                                controlled
                                collapsible
                                key={id}
                                shadowed={false}
                                collapsed={collapseAll}
                                onCollapseToggle={() => isFunction(onGroupCollapse) && onGroupCollapse(id)}
                                headerClassName="txn--font-14 txn--font-medium txn--margin-top-16 txn--margin-bottom-12"
                                header={
                                    <GroupHeader
                                        groupName={name}
                                        isGroupSelected={isGroupSelected}
                                        isPartiallyChecked={isPartiallyChecked}
                                        groupId={id}
                                        onGroupSelection={handleGroupSelection}
                                        disabled={isGroupDisabled}
                                    />
                                }>
                                <div className="txn--padding-top-12 txn--padding-bottom-16">
                                    <GroupedRadioOrCheckboxesV2
                                        isControlled
                                        type="checkbox"
                                        size="sm"
                                        options={optionsList}
                                        isChecked={value => currentSelections.includes(value)}
                                        spanClassName="txn--overflow-x-hidden grouped-checkbox-item"
                                        className="grouped-checkbox-container txn--flex-1"
                                        onChange={e => {
                                            const { value, checked } = e.target;
                                            if (onItemSelect) {
                                                onItemSelect({
                                                    name: value,
                                                    value: checked,
                                                });
                                            }
                                            onUpdateSelections(checked, value);
                                        }}
                                    />
                                </div>
                            </Panel>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default GroupedSearchableMultiSelect;
