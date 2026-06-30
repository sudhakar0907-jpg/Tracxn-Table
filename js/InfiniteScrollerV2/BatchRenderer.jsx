import { createElement, cloneElement, memo } from 'react';
import Measure from 'react-measure';
import { isString } from '@tracxn/utils';
import ItemRendererWrapper from './ItemRendererWrapper';
import { EMPTY_FUNCTION, EMPTY_OBJECT } from '../../constant';

const Wrapper = ({ ref, as = 'div', style = EMPTY_OBJECT, className = '', children = null }) =>
    createElement(as, { ref, style, className }, children);

const DEFAULT_GET_ITEM_KEY = (item, index) => (isString(item) ? item : index);

const BatchRenderer = props => {
    const {
        batch,
        index,
        getItemKey = DEFAULT_GET_ITEM_KEY,
        batchSize,
        wrapperElement = 'div',
        dimension,
        setDimension = EMPTY_FUNCTION,
        RenderItem,
        visible = true,
        itemHeight = null,
        wrapperStyle = EMPTY_OBJECT,
        wrapperClassName = null,
    } = props;

    const hasFixedHeightItems = !!itemHeight;
    let batchWrapper = null;

    if (visible) {
        const items = batch.map((item, idx) => {
            const actualIndex = batchSize * index + idx;
            const key = getItemKey(item, actualIndex);
            return <ItemRendererWrapper key={key} item={item} index={actualIndex} RenderItem={RenderItem} />;
        });

        const itemsBatch = (
            <Wrapper data-scroller-batch={index} as={wrapperElement} style={wrapperStyle} className={wrapperClassName}>
                {items}
            </Wrapper>
        );

        batchWrapper = hasFixedHeightItems ? (
            // No need to add resize observer to batch of fixed height items
            itemsBatch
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
                {({ measureRef }) => cloneElement(itemsBatch, { ref: measureRef })}
            </Measure>
        );
    } else {
        batchWrapper = (
            <div
                style={{
                    height: dimension.height,
                }}
            />
        );
    }

    return batchWrapper;
};

export default memo(BatchRenderer);
