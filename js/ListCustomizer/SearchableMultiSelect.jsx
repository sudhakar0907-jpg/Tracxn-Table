/* eslint-disable react/no-multi-comp */
import debounce from 'lodash/debounce';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { EMPTY_ARRAY, EMPTY_FUNCTION, EMPTY_OBJECT } from '../../constant';
import GroupedRadioOrCheckboxesV2 from '../GroupedRadioOrCheckboxesV2';
import InputWithIconV2 from '../InputWithIconV2';
import SEARCH_EMPTY_STATE_DEFAULT from './constants';
import ListCustomizerPresets from './ListCustomizerPresets';

const EmptyResultsRenderer = ({
    tabData: {
        emptyResults: { title = SEARCH_EMPTY_STATE_DEFAULT.title, imageUrl = SEARCH_EMPTY_STATE_DEFAULT.imageUrl } = {},
    } = EMPTY_OBJECT,
}) => {
    return (
        <div className="txn--flex-1 txn--display-flex-column txn--flex-justify-center txn--flex-align-center txn--margin-vertical-16">
            <img alt="no-result-found" src={imageUrl} width={100} loading="lazy" />
            <div className="txn--margin-top-12 txn--font-14 txn--font-medium">{title}</div>
        </div>
    );
};

const SearchableMultiSelect = ({
    presets = EMPTY_ARRAY,
    onPresetClick = EMPTY_FUNCTION,
    onSearch = EMPTY_FUNCTION,
    onItemSelect = EMPTY_FUNCTION,
    currentSelections = EMPTY_ARRAY,
    listConfig = EMPTY_OBJECT,
    onUpdateSelections,
    containerStyles = EMPTY_OBJECT,
    placeholder = 'Search',
    bannerNode,
}) => {
    const [searchInput, setSearchInput] = useState('');

    const debouncedSetSearchTerm = useCallback(
        debounce(val => setSearchInput(val), 200),
        [],
    );

    useEffect(() => {
        if (onSearch && searchInput.trim().length) {
            onSearch();
        }
    }, [searchInput, onSearch]);

    const optionsList = useMemo(() => {
        return Object.keys(listConfig).reduce((acc, item) => {
            const {
                name: itemName = '',
                disabled = false,
                defaultChecked = false,
                addOnNode,
                frozen,
                alwaysVisible,
            } = listConfig[item];
            if (!searchInput || itemName.toLowerCase().includes(searchInput.toLowerCase())) {
                acc.push({
                    value: item,
                    title: itemName,
                    label: (
                        <div className="txn--display-flex-row txn--flex-align-center">
                            <div className="txn--text-truncate txn--width-auto">{itemName}</div>
                            <div className="txn--margin-left-4">{addOnNode}</div>
                        </div>
                    ),
                    disabled: alwaysVisible || frozen || disabled,
                    defaultChecked,
                });
            }
            return acc;
        }, []);
    }, [listConfig, searchInput]);

    return (
        <div
            style={containerStyles}
            className="txn--padding-16 txn--display-flex-column txn--overflow-y-auto comp--searchable-multiselect">
            {/* Banner node */}
            {bannerNode && <div className="txn--margin-bottom-16">{bannerNode}</div>}
            {/* Search input */}
            <InputWithIconV2
                type="text"
                prependSearchIcon
                defaultValue={searchInput}
                className="txn--margin-bottom-8"
                size="sm"
                placeholder={placeholder}
                onChange={({ target: { value = '' } = {} } = {}) => debouncedSetSearchTerm(value)}
            />
            <ListCustomizerPresets className="txn--margin-bottom-8" presets={presets} onPresetClick={onPresetClick} />
            {searchInput.trim() && !optionsList.length ? (
                <EmptyResultsRenderer />
            ) : (
                <div className="txn--flex-1 txn--margin-top-8">
                    <GroupedRadioOrCheckboxesV2
                        size="md"
                        isControlled
                        type="checkbox"
                        options={optionsList}
                        spanClassName="txn--overflow-x-hidden"
                        labelClassName="txn--text-color-dark-gray"
                        isChecked={value => currentSelections.includes(value)}
                        className="checkbox-container"
                        onChange={e => {
                            const { value, checked } = e.target;
                            if (onItemSelect) {
                                onItemSelect({
                                    name: listConfig[value]?.name || '',
                                    value: checked,
                                });
                            }
                            onUpdateSelections(checked, value);
                        }}
                    />
                </div>
            )}
        </div>
    );
};

export default SearchableMultiSelect;
