/* eslint-disable react/no-multi-comp */
import { useMemo, useCallback, useRef, useEffect } from 'react';
import { isFunction } from '@tracxn/utils';
import usePreviousValue from './usePrevious';
import TooltipV2 from '../TooltipV2';
import { ButtonV2WithoutStyles as UnstyledButton } from '../ButtonV2';
import SortableList from './Sortable/SortableList';
import clsx from '../Utils/functions/clsx';
import { EMPTY_ARRAY, EMPTY_FUNCTION, EMPTY_OBJECT } from '../../constant';

const ITEM_SORTER_EMPTY_STATE_DEFAULT = {
    title: 'No Items Selected!',
    message: 'Select some items to reorder them',
};

const EmptySelectionsRenderer = ({
    tabData: {
        emptyResults: {
            title = ITEM_SORTER_EMPTY_STATE_DEFAULT.title,
            message = ITEM_SORTER_EMPTY_STATE_DEFAULT.message,
        } = EMPTY_OBJECT,
    } = EMPTY_OBJECT,
}) => {
    return (
        <div className="txn--font-14 txn--flex-1 txn--display-flex-column txn--flex-justify-center txn--flex-align-center">
            <span className="txn--font-medium">{title}</span>
            <span className="txn--text-color-dark-gray txn--margin-top-4">{message}</span>
        </div>
    );
};

const ItemRenderer = props => {
    const { row: { key = '', name = '', frozen = false } = {}, containerProps = {}, disableReorder = false } = props;
    const { isRemovable, customRemoveHandler } = containerProps;

    return (
        <div
            data-frozen={frozen}
            className={clsx(
                frozen ? 'txn--background-color-black-haze' : 'txn--background-color-white',
                'comp--item-sorter__items-container__items txn--padding-8 txn--display-flex-row txn--flex-align-center txn--font-14 txn--border-alt txn--border-radius-sm txn--margin-vertical-4',
            )}>
            {!disableReorder && (
                <i
                    className={clsx(
                        'txn--font-14 txn--icon-drag-and-drop txn--margin-right-8',
                        frozen ? 'txn--text-color-french-gray' : 'txn--text-color-aluminum',
                    )}
                />
            )}
            <TooltipV2 overlayContent={name}>
                <span
                    className={clsx(
                        frozen ? 'txn--text-color-dark-silver' : 'txn--text-color-dark-gray',
                        'txn--display-inline-block txn--text-truncate txn--flex-1 comp--item-sorter__items-container__items__span',
                    )}>
                    {name}
                </span>
            </TooltipV2>
            {isRemovable ? (
                <UnstyledButton
                    type="button"
                    className="txn--margin-left-20"
                    disabled={frozen}
                    onClick={() => !frozen && customRemoveHandler && customRemoveHandler(key)}>
                    <i
                        className={clsx(
                            'txn--icon-cancel txn--item-sorter__items-container__items__delete-icon',
                            frozen ? 'txn--text-color-french-gray' : 'txn--text-color-aluminum',
                        )}
                    />
                </UnstyledButton>
            ) : null}
        </div>
    );
};

// eslint-disable-next-line react/no-multi-comp
const ItemSorter = ({
    onItemSelect = EMPTY_FUNCTION,
    onReorder = EMPTY_FUNCTION,
    disableReorder = false,
    tabData,
    currentSelections = EMPTY_ARRAY,
    listConfig = EMPTY_OBJECT,
    containerStyles = EMPTY_OBJECT,
    isMobile = null,
    setCurrentSelections,
    setCurrentReorderKeys,
    onToggleShadowInModalFooter,
}) => {
    const containerRef = useRef();

    const prevSelectionsLength = usePreviousValue(currentSelections.length);

    useEffect(() => {
        // Scroll to the updated selection to keep it in view
        const containerElement = containerRef.current;
        if (prevSelectionsLength && prevSelectionsLength < currentSelections.length && containerElement) {
            containerElement.scrollTo({ top: containerElement.scrollHeight, behavior: 'smooth' });
        }
        if (isMobile) {
            onToggleShadowInModalFooter(
                !!containerElement && containerElement.scrollHeight > containerElement.clientHeight,
            );
        }
    }, [currentSelections, prevSelectionsLength, isMobile]);

    const formattedItems = useMemo(() => {
        return currentSelections
            .map(item => {
                const listItem = listConfig[item];
                return listItem
                    ? { key: item, name: listItem.name, frozen: listItem.frozen, alwaysVisible: listItem.alwaysVisible }
                    : null;
            })
            .filter(Boolean)
            .sort((a, b) => {
                return Number(b.frozen) - Number(a.frozen);
            });
    }, [listConfig, currentSelections]);

    const customSortHandler = useCallback(
        (updatedItems = []) => {
            const updateItemKeys = updatedItems.map(item => item.key);
            setCurrentSelections(updateItemKeys);
            setCurrentReorderKeys(updateItemKeys);
            if (isFunction(onReorder)) {
                onReorder(updatedItems);
            }
        },
        [onReorder],
    );

    const customRemoveHandler = useCallback(
        itemToRemove => {
            const newItems = currentSelections.filter(item => item !== itemToRemove);
            setCurrentSelections(newItems);
            setCurrentReorderKeys(newItems);
            onItemSelect({ name: itemToRemove, value: false });
        },
        [currentSelections],
    );

    const renderItem = useCallback(
        item => (
            <ItemRenderer
                row={item}
                key={item.key}
                disableReorder={disableReorder}
                containerProps={{ isRemovable: !item.alwaysVisible, customRemoveHandler }}
            />
        ),
        [disableReorder, customRemoveHandler],
    );

    const renderList = useCallback(() => {
        if (!currentSelections.length) {
            return <EmptySelectionsRenderer tabData={tabData} />;
        }

        if (disableReorder) {
            return (
                <>
                    {formattedItems.map((item, index) => (
                        <div key={item.key} className={clsx(item.frozen && 'txn--cursor-not-allowed')}>
                            {renderItem(item, index)}
                        </div>
                    ))}
                </>
            );
        }

        return (
            <SortableList
                items={formattedItems}
                handleReorder={customSortHandler}
                getId={item => item.key}
                renderItem={renderItem}
            />
        );
    }, [formattedItems, disableReorder, customSortHandler, renderItem]);

    return (
        <div
            ref={containerRef}
            style={containerStyles} // Used to set container height i.e Max-height of container should be 600 in desktop but in mobile it will be 100vh - (Header + Footer)
            className="txn--padding-16 txn--display-flex-column txn--overflow-y-auto txn--background-color-ghost-white">
            {!isMobile && (
                <div className="txn--font-14 txn--font-medium txn--margin-bottom-12">{tabData?.title ?? ''}</div>
            )}
            {renderList()}
        </div>
    );
};

export default ItemSorter;
