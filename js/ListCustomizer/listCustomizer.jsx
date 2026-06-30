import { isArray, isExisty, isFunction, isString, removeDuplicates } from '@tracxn/utils';
import isEqual from 'lodash/isEqual';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMPTY_ARRAY, EMPTY_FUNCTION, EMPTY_OBJECT } from '../../constant';
import '../../stylesheets/listCustomizer.scss';
import ButtonV2 from '../ButtonV2';
import Modal from '../Modal/Modal';
import ModalBody from '../Modal/ModalBody';
import ModalFooter from '../Modal/ModalFooter';
import ModalHeader from '../Modal/ModalHeader';
import ModalTitle from '../Modal/ModalTitle';
import Tabs from '../Tabs';
import ClientProperties from '../Utils/ClientProperties';
import clsx from '../Utils/functions/clsx';
import SEARCH_EMPTY_STATE_DEFAULT from './constants';
import GroupedSearchableMultiSelect from './GroupItems';
import ItemSorter from './ItemSorter';
import SearchableMultiSelect from './SearchableMultiSelect';
import usePrevious from './usePrevious';

/**
 * @typedef {Object} ListCustomizerProps
 * @property {Array<Object>} [list=[]] - List of items to customize
 * @property {boolean} [controlled=false] - Controlled modal state
 * @property {boolean} [modalState=false] - Modal open state
 * @property {Array<Object>} [groups=[]] - Item groups
 * @property {string} [featureName='Columns'] - Feature name (e.g., 'Columns')
 * @property {string} [placeholder=''] - Search placeholder
 * @property {string[]} [alwaysVisibleKeys=[]] - Keys that are always visible
 * @property {string[]} [frozenKeys=[]] - Keys that are frozen
 * @property {boolean} [defaultOpen=false] - Default modal open state
 * @property {number} [modalMaxHeight=650] - Modal max height
 * @property {string} [modalSize=''] - Modal size
 * @property {Array<Object>} [tabsConfig] - Tabs configuration
 * @property {string[]} [defaultOrderKeys=[]] - Default order keys
 * @property {string[]} [reorderKeys=[]] - Reorder keys
 * @property {Object} [customizerButton] - Customizer button config
 * @property {(args: Object) => void} [onCustomize] - Customize callback
 * @property {(item: Object) => void} [onItemSelect] - Item select callback
 * @property {(group: Object) => void} [onGroupSelect] - Group select callback
 * @property {() => void} [onCollapseAll] - Collapse all callback
 * @property {(group: Object) => void} [onGroupCollapse] - Group collapse callback
 * @property {(keys: string[]) => void} [onReorder] - Reorder callback
 * @property {() => void} [onClose] - Close callback
 * @property {(query: string) => void} [onSearch] - Search callback
 * @property {() => void} [onCustomizerClick] - Customizer click callback
 * @property {() => void} [onRestoreDefault] - Restore default callback
 * @property {() => void} [onSave] - Save callback
 * @property {React.ReactNode} [bannerNode] - Banner node
 * @property {boolean} [disableReset=false] - Disable reset button
 * @property {boolean} [disableSubmit=false] - Disable submit button
 * @property {boolean} [disableReorder=false] - Disable reorder functionality
 * @property {Array<{ id: string, label: string, columnKeys?: string[] }>} [presets=[]] - Quick-apply presets shown inside the modal
 * @property {(args: { presetId: string, label: string }) => void} [onPresetSelect] - Called when a modal preset is applied
 */

const normalizePx = value => {
    if (!isExisty(value) || (isString(value) && value.endsWith('px'))) {
        return value;
    }
    return `${value}px`;
};

const MODAL_HEADER_HEIGHT = 51;
const MODAL_FOOTER_HEIGHT = 64;
const DEFAULT_MODAL_MAX_HEIGHT_IN_DESKTOP = 650;

const TabsConfig = [
    {
        key: 'addOrRemove',
        getTitle: () => 'Add/Remove Columns',
        emptyResults: SEARCH_EMPTY_STATE_DEFAULT,
    },
    {
        width: '300px',
        key: 'reorder',
        getTitle: () => `Reorder Columns`,
        emptyResults: {
            title: 'No Columns Selected!',
            message: 'Select some columns to reorder them',
        },
    },
];

/**
 * List customizer component for managing columns/items
 * @type {React.FC<ListCustomizerProps>}
 */
function ListCustomizer({
    list = EMPTY_ARRAY,
    controlled = false,
    modalState = false,
    groups = EMPTY_ARRAY,
    featureName = 'Columns',
    placeholder = '',
    alwaysVisibleKeys = EMPTY_ARRAY,
    frozenKeys = EMPTY_ARRAY,
    defaultOpen = false,
    modalMaxHeight = DEFAULT_MODAL_MAX_HEIGHT_IN_DESKTOP,
    modalSize: modalSizeFromProps = '',
    tabsConfig = TabsConfig,
    defaultOrderKeys: defaultOrderKeysFromProps = [],
    reorderKeys: reorderKeysFromProps = EMPTY_ARRAY,
    client = EMPTY_OBJECT,
    customizerButton: { buttonText = 'Customize Columns', className: buttonClassName = '', renderer } = EMPTY_OBJECT,
    onCustomize = EMPTY_FUNCTION,
    onItemSelect = EMPTY_FUNCTION,
    onGroupSelect = EMPTY_FUNCTION,
    onCollapseAll = EMPTY_FUNCTION,
    onGroupCollapse = EMPTY_FUNCTION,
    onReorder = EMPTY_FUNCTION,
    onClose = EMPTY_FUNCTION,
    onSearch = EMPTY_FUNCTION,
    onCustomizerClick = EMPTY_FUNCTION,
    onRestoreDefault = EMPTY_FUNCTION,
    onSave = EMPTY_FUNCTION,
    bannerNode,
    disableReset = false,
    disableSubmit = false,
    disableReorder = false,
    presets = EMPTY_ARRAY,
    onPresetSelect = EMPTY_FUNCTION,
}) {
    const defaultOrderKeys = useMemo(() => {
        if (defaultOrderKeysFromProps.length > 0) {
            return defaultOrderKeysFromProps;
        }
        return removeDuplicates(
            list
                .filter(c => !c.hidden)
                .map(c => c.key)
                .concat(alwaysVisibleKeys),
        );
    }, []);

    const hasGroupedSelections = groups && isArray(groups) && groups.length > 0;

    const modalSize = modalSizeFromProps || (hasGroupedSelections ? 'lg' : 'md');

    const [customizationModalActive, setCustomizationModalActive] = useState(defaultOpen);
    const [reorderKeys, setReorderKeys] = useState([]);
    const [selections, setSelections] = useState([]);
    const [currentReorderKeys, setCurrentReorderKeys] = useState([]);
    const [currentSelections, setCurrentSelections] = useState([]);
    const [currentActiveTab, setCurrentActiveTab] = useState(0);

    const previousSelections = usePrevious(selections);
    const previousReorderKeys = usePrevious(reorderKeys);
    const modalFooterRef = useRef();
    useEffect(() => {
        if (reorderKeysFromProps.length > 0) {
            setReorderKeys(reorderKeysFromProps);
            setSelections(reorderKeysFromProps);
        } else {
            const defaultReorderAndChecked = removeDuplicates(
                list
                    .filter(c => !c.hidden)
                    .map(c => c.key)
                    .concat(alwaysVisibleKeys),
            );
            setReorderKeys(defaultReorderAndChecked);
            setSelections(defaultReorderAndChecked);
        }
    }, [list, reorderKeysFromProps]);

    useEffect(() => {
        if (controlled) {
            setCustomizationModalActive(modalState);
        }
    }, [modalState, controlled]);

    useEffect(() => {
        if (customizationModalActive) {
            setCurrentSelections(selections);
            setCurrentReorderKeys(reorderKeys);
        }
    }, [customizationModalActive, selections, reorderKeys]);

    const onUpdateSelections = useCallback((checked, key) => {
        if (checked) {
            setCurrentSelections(prev => removeDuplicates([...prev, key]));
            setCurrentReorderKeys(prev => removeDuplicates([...prev, key]));
        } else {
            setCurrentSelections(prev => prev.filter(s => s !== key));
            setCurrentReorderKeys(prev => prev.filter(r => r !== key));
        }
    }, []);

    const handleOpen = useCallback(() => {
        setCustomizationModalActive(true);
        if (isFunction(onCustomizerClick)) {
            onCustomizerClick();
        }
    }, [onCustomizerClick]);

    const handleModalClose = useCallback(
        reason => {
            setCustomizationModalActive(false);
            if (isFunction(onClose)) {
                onClose({ reason });
            }
        },
        [onClose],
    );

    const handleCustomize = useCallback(
        ({ isReset = false, isSaved = false }) => {
            const orderChanged = !isEqual(previousReorderKeys, currentReorderKeys);
            const selectionChanged = !isEqual(previousSelections, currentSelections);
            const customized = orderChanged || selectionChanged;

            let finalReorderKeys;
            let finalSelectedKeys;

            if (isReset) {
                finalReorderKeys = defaultOrderKeys;
                finalSelectedKeys = defaultOrderKeys;
            } else {
                finalReorderKeys = isSaved && orderChanged ? currentReorderKeys : previousReorderKeys;
                finalSelectedKeys = isSaved && selectionChanged ? currentSelections : previousSelections;
            }

            const cbParams = {
                selectedKeys: finalSelectedKeys,
                reorderKeys: finalReorderKeys,
                oldSelectedKeys: previousSelections,
                oldReorderKeys: previousReorderKeys,
                isReset,
                isSaved,
                customized,
            };

            if (isSaved) {
                if (isFunction(onSave)) onSave(cbParams);
                setReorderKeys(finalReorderKeys);
                setSelections(finalSelectedKeys);
                handleModalClose('SAVE');
            }
            if (isReset) {
                if (isFunction(onRestoreDefault)) onRestoreDefault(cbParams);
                setCurrentReorderKeys(defaultOrderKeys);
                setCurrentSelections(defaultOrderKeys);
            }
        },
        [
            onRestoreDefault,
            onSave,
            onCustomize,
            previousReorderKeys,
            previousSelections,
            currentReorderKeys,
            currentSelections,
        ],
    );

    const handleResetToDefaultSettings = useCallback(() => {
        if (disableReset) return;
        handleCustomize({ isReset: true });
    }, [handleCustomize, disableReset]);

    const tabsList = useMemo(() => {
        return tabsConfig.map(({ getTitle, ...rest }) => {
            return { ...rest, title: getTitle({ selectedKeys: currentSelections }) };
        });
    }, [currentSelections, tabsConfig]);

    const listConfig = useMemo(() => {
        const map = {};
        list.forEach(i => {
            const alwaysVisible = alwaysVisibleKeys?.includes(i.key);
            const frozen = frozenKeys?.includes(i.key);
            map[i.key] = { ...i, alwaysVisible, frozen };
        });
        return map;
    }, [list]);

    const onToggleShadowInModalFooter = useCallback(isShadowVisible => {
        if (isShadowVisible) {
            modalFooterRef.current?.classList.add('cmp-modal__footer-shadow');
        } else {
            modalFooterRef.current?.classList.remove('cmp-modal__footer-shadow');
        }
    }, []);

    const handlePresetClick = useCallback(
        preset => {
            const { columnKeys = [] } = preset;
            setCurrentSelections(columnKeys);
            setCurrentReorderKeys(columnKeys);
            onPresetSelect?.(preset);
        },
        [onPresetSelect],
    );

    const getTabComponent = useCallback(
        (tabIdx, additionalStyles = {}) => {
            const tabData = tabsList[tabIdx];
            if (tabData.key === 'addOrRemove') {
                const SelectableComponent = hasGroupedSelections ? GroupedSearchableMultiSelect : SearchableMultiSelect;
                return (
                    <SelectableComponent
                        key={tabIdx}
                        tabData={tabData}
                        onSearch={onSearch}
                        placeholder={placeholder || `Search for ${featureName}`}
                        listConfig={listConfig}
                        list={list}
                        presets={presets}
                        onPresetClick={handlePresetClick}
                        onItemSelect={onItemSelect}
                        containerStyles={additionalStyles}
                        groups={groups}
                        onUpdateSelections={onUpdateSelections}
                        currentSelections={currentSelections}
                        setCurrentSelections={setCurrentSelections}
                        setCurrentReorderKeys={setCurrentReorderKeys}
                        onGroupSelect={onGroupSelect}
                        onCollapseAll={onCollapseAll}
                        onGroupCollapse={onGroupCollapse}
                        bannerNode={bannerNode}
                    />
                );
            }
            if (tabData.key === 'reorder') {
                return (
                    <ItemSorter
                        key={tabIdx}
                        disableReorder={disableReorder}
                        tabData={tabData}
                        currentSelections={currentSelections}
                        onReorder={onReorder}
                        onItemSelect={onItemSelect}
                        listConfig={listConfig}
                        isMobile={client?.isMobile}
                        containerStyles={additionalStyles}
                        setCurrentSelections={setCurrentSelections}
                        setCurrentReorderKeys={setCurrentReorderKeys}
                        onToggleShadowInModalFooter={onToggleShadowInModalFooter}
                    />
                );
            }
            return null;
        },
        [
            tabsList,
            onSearch,
            currentSelections,
            currentReorderKeys,
            featureName,
            list,
            onReorder,
            onItemSelect,
            hasGroupedSelections,
            disableReorder,
        ],
    );
    const isMobile = client?.isMobile;

    let customizerButton;
    if (renderer) {
        customizerButton = renderer({ onClick: handleOpen });
    } else {
        customizerButton = (
            <small
                role="button"
                className={clsx('comp-list-customizer__button', buttonClassName)}
                tabIndex={0}
                onKeyDown={e => {
                    if (e.which === 13) {
                        handleOpen();
                    }
                }}
                onClick={handleOpen}>
                <i className="fa fa-cogs txn--padding-right-4" />
                {buttonText}
            </small>
        );
    }
    return (
        <>
            {!defaultOpen && customizerButton}

            <Modal
                show={customizationModalActive}
                onHide={() => customizationModalActive && handleModalClose('CLOSE')}
                size={modalSize}
                slim
                className={clsx(
                    'comp-list-customizer__modal',
                    !isMobile && 'txn--border-radius-slg txn--overflow-hidden',
                )}>
                <ModalHeader closeButton>
                    <ModalTitle>
                        <div className="txn--text-heading">{`Customize ${featureName}`}</div>
                    </ModalTitle>
                </ModalHeader>
                <ModalBody className="txn--padding-clear">
                    {isMobile ? (
                        <div
                            style={{
                                display: 'grid',
                                overflow: 'hidden',
                                gridTemplateRows: 'auto 1fr',
                                height: `calc(100vh - ${normalizePx(MODAL_HEADER_HEIGHT + MODAL_FOOTER_HEIGHT)})`,
                            }}>
                            <Tabs
                                size="lg"
                                isSecondaryTab
                                bordered={false}
                                tabData={tabsList}
                                transitionEnterTimeout={100}
                                activeTab={currentActiveTab}
                                handleSelect={(_, index) => {
                                    setCurrentActiveTab(index);
                                }}
                                parentClassName="txn--border-bottom-alt txn--overflow-x-auto "
                            />

                            {isExisty(currentActiveTab) && currentActiveTab < tabsList.length
                                ? getTabComponent(currentActiveTab)
                                : null}
                        </div>
                    ) : (
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: tabsList.map(({ width }) => normalizePx(width) || '1fr').join(' '),
                            }}>
                            {tabsList.map((_, idx) =>
                                getTabComponent(idx, {
                                    maxHeight: `calc(${normalizePx(modalMaxHeight)} - ${normalizePx(
                                        MODAL_HEADER_HEIGHT + MODAL_FOOTER_HEIGHT,
                                    )})`,
                                }),
                            )}
                        </div>
                    )}
                </ModalBody>
                <ModalFooter className="txn--background-color-white txn--padding-clear">
                    <div
                        className="txn--display-flex-row txn--flex-justify-space-between txn--padding-16"
                        ref={modalFooterRef}>
                        <div
                            className={clsx(
                                'txn--text-body txn--display-flex-row txn--flex-align-center txn--margin-right-16',
                                disableReset
                                    ? 'txn--text-color-aluminum txn--user-select-none txn--cursor-not-allowed'
                                    : 'txn--text-color-curious-blue txn--cursor-pointer',
                            )}
                            onClick={handleResetToDefaultSettings}
                            role="button"
                            tabIndex={disableReset ? -1 : 0}
                            onKeyDown={e => {
                                if (e.keyCode === 13) {
                                    handleResetToDefaultSettings();
                                }
                            }}>
                            <i className="fa fa-reply txn--margin-right-8" /> Reset to default
                        </div>
                        <div>
                            <ButtonV2
                                className="txn--margin-right"
                                onClick={() => handleModalClose('CANCEL')}
                                size="sm"
                                variant="minimal">
                                Cancel
                            </ButtonV2>
                            <ButtonV2
                                disabled={disableSubmit || !customizationModalActive}
                                onClick={() => {
                                    handleCustomize({ isSaved: true });
                                }}
                                size="sm">
                                Save
                            </ButtonV2>
                        </div>
                    </div>
                </ModalFooter>
            </Modal>
        </>
    );
}

const ListCustomizerWrapper = props => (
    <ClientProperties>
        <ListCustomizer {...props} />
    </ClientProperties>
);

export default ListCustomizerWrapper;
