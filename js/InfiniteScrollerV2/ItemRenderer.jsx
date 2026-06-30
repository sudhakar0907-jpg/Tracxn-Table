import { cloneElement, memo } from 'react';
import Measure from 'react-measure';
import { isString } from '@tracxn/utils';
import ItemRendererWrapper from './ItemRendererWrapper';
import { EMPTY_FUNCTION } from '../../constant';

const defaultGetItemKey = (item, index) => (isString(item) ? item : index);

const ItemRenderer = props => {
    const {
        item,
        index,
        getItemKey = defaultGetItemKey,
        dimensions,
        setDimension = EMPTY_FUNCTION,
        RenderItem,
        visible = true,
        itemHeight = null,
    } = props;

    const hasFixedHeightItems = !!itemHeight;
    let batchWrapper = null;

    if (visible) {
        const key = getItemKey(item, index);
        const itemElement = <ItemRendererWrapper key={key} item={item} index={index} RenderItem={RenderItem} />;

        batchWrapper = hasFixedHeightItems ? (
            // No need to add resize observer to batch of fixed height items
            itemElement
        ) : (
            // Add resize observer to batch of dynamic items
            <Measure
                // actual height of element including content margins
                margin
                offset
                onResize={contentRect => {
                    const { margin, offset } = contentRect;
                    const height = margin.top + margin.bottom + offset.height;
                    const width = margin.left + margin.right + offset.width;
                    setDimension(index, { height, width });
                }}>
                {({ measureRef }) => cloneElement(itemElement, { ref: measureRef })}
            </Measure>
        );
    } else {
        batchWrapper = (
            <div
                style={{
                    height: dimensions.height,
                }}
            />
        );
    }

    return batchWrapper;
};

export default memo(ItemRenderer);
