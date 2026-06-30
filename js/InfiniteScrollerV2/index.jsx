import { useWindowSize } from '@react-hook/window-size';
import { isString } from '@tracxn/utils';
import chunk from 'lodash/chunk';
import { memo, useMemo } from 'react';
import { useResizeDetector } from 'react-resize-detector';
import { EMPTY_ARRAY, EMPTY_OBJECT } from '../../constant';
import BatchRenderer from './BatchRenderer';
import { DefaultRenderContainer, DefaultRenderItem } from './DefaultRenderers';
import ItemRenderer from './ItemRenderer';
import Sentinel from './Sentinel';
import useVisibilityAndDimension from './useVisibilityAndDimension';

/**
 * @typedef {Object} InfiniteScrollerV2Props
 * @property {number} [visibilityWindowHeight=8000] - Height of the visibility window in pixels
 * @property {Array<any>} [items] - Array of items to render
 * @property {boolean} [hasMore=false] - Whether there are more items to load
 * @property {React.ReactNode} [loader] - Loader component to show while loading more items
 * @property {number} [loadMoreBufferDistance=250] - Distance from bottom to trigger loadMore
 * @property {(item: any, index: number) => string | number} [getItemKey] - Function to get unique key for each item
 * @property {() => void} loadMore - Function to load more items
 * @property {boolean} [batch=true] - Whether to batch render items
 * @property {React.RefObject<HTMLElement>} [scrollParent] - Reference to scroll container element
 * @property {number} [minItemHeight=20] - Minimum height of each item in pixels
 * @property {React.ComponentType<any>} [children] - Component to render each item
 * @property {boolean} [removeChildFromDOM=true] - Whether to remove invisible items from DOM
 * @property {React.ComponentType<any>} [RenderContainer] - Container component wrapper
 * @property {number} [itemHeight] - Fixed height for all items (enables optimization)
 * @property {number} [virtualizationTriggerDistance=500] - Distance to trigger virtualization
 * @property {number} [topOffset=0] - Top offset of the list from the scroll root in pixels
 * @property {string} [wrapperElement='div'] - HTML element type for wrapper
 * @property {string} [wrapperClassName] - CSS class for wrapper element
 * @property {React.CSSProperties} [wrapperStyle] - Inline styles for wrapper element
 * @property {number} [batchSize=10] - Number of items per batch
 * @property {boolean} [useWindow=true] - Whether to use window as scroll container
 */

const getVisibleIndexes = visibility => {
    const start = visibility.findIndex(Boolean);
    // No batch is visible yet (e.g. list sits entirely below a topOffset header on initial render).
    // Return [0, -1] so slice(0, 0) produces an empty current array and all batches go into `next`
    // as height placeholders — avoiding the slice(-1, ...) mis-index that would occur without this guard.
    if (start === -1) {
        return [0, -1];
    }
    let end = start;
    for (let i = start + 1; i < visibility.length; i += 1) {
        if (visibility[i]) {
            end = i;
        }
    }
    return [start, end];
};

const GET_ITEM_KEY = (item, index) => (isString(item) ? item : index);

const BaseRenderer = props => {
    const {
        visibilityWindowHeight = 8000,
        items = EMPTY_ARRAY,
        hasMore = false,
        loader = null,
        loadMoreBufferDistance = 250,
        getItemKey = GET_ITEM_KEY,
        loadMore,
        batch = true,
        scrollParent = null,
        minItemHeight = 20,
        children = DefaultRenderItem,
        removeChildFromDOM = true,
        RenderContainer = DefaultRenderContainer,
        itemHeight = undefined,
        virtualizationTriggerDistance = 500,
        topOffset = 0,
        wrapperElement = 'div',
        wrapperClassName = null,
        wrapperStyle = EMPTY_OBJECT,
        batchSize: propBatchSize = 10,
        forwardRef = undefined,
    } = props;

    const batchSize = useMemo(() => (batch ? propBatchSize : 1), [batch, propBatchSize]);
    const estimatedBatchHeight = useMemo(() =>
        Math.ceil(visibilityWindowHeight / ((itemHeight || minItemHeight) * batchSize)),
    );
    const batchedItems = useMemo(() => (batch ? chunk(items, batchSize) : items), [items, batchSize, batch]);
    const [dimensions, visibility, setDimension] = useVisibilityAndDimension({
        root: scrollParent?.current,
        containerHeight: visibilityWindowHeight,
        minItemHeight,
        itemHeight,
        batchSize,
        virtualizationTriggerDistance,
        topOffset,
        itemsCount: items.length,
    });
    let current = batchedItems;
    let previous = [];
    let next = [];
    let prevHeight;
    let nextHeight;

    if (removeChildFromDOM) {
        const [startIndex, endIndex] = getVisibleIndexes(visibility);
        previous = batchedItems.slice(0, startIndex);
        current = batchedItems.slice(startIndex, endIndex + 1);
        next = batchedItems.slice(endIndex + 1, batchedItems.length);

        prevHeight = previous.reduce((p, c, i) => {
            const index = i;
            const dimension = dimensions[index];
            return p + (dimension?.height || estimatedBatchHeight);
        }, 0);

        nextHeight = next.reduce((p, c, i) => {
            const index = previous.length + current.length + i;
            const dimension = dimensions[index];
            return p + (dimension?.height || estimatedBatchHeight);
        }, 0);
    }

    const batchedElements = current.map((item, i) => {
        const index = previous.length + i;
        const visible = !removeChildFromDOM || visibility[index];
        return batch ? (
            <BatchRenderer
                key={`${index}`}
                batch={item}
                index={index}
                getItemKey={getItemKey}
                batchSize={batchSize}
                wrapperElement={wrapperElement}
                setDimension={setDimension}
                RenderItem={children}
                dimension={dimensions[index]}
                visible={visible}
                itemHeight={itemHeight}
                wrapperStyle={wrapperStyle}
                wrapperClassName={wrapperClassName}
            />
        ) : (
            <ItemRenderer
                item={item}
                index={index}
                RenderItem={children}
                dimension={dimensions[index]}
                visible={visible}
                key={`${index}`}
                getItemKey={getItemKey}
                setDimension={setDimension}
                itemHeight={itemHeight}
            />
        );
    });

    return (
        <RenderContainer forwardRef={forwardRef}>
            {prevHeight ? <div style={{ height: prevHeight, visibility: 'hidden' }} /> : null}
            {batchedElements}
            {nextHeight ? <div style={{ height: nextHeight, visibility: 'hidden' }} /> : null}
            {hasMore ? (
                <Sentinel
                    loadMore={loadMore}
                    loadMoreBufferDistance={loadMoreBufferDistance}
                    loader={loader}
                    wrapperElement={wrapperElement}
                    items={items}
                    batchSize={batchSize}
                    root={scrollParent?.current}
                />
            ) : null}
        </RenderContainer>
    );
};

const WindowContainer = props => {
    const [width, height] = useWindowSize();
    return <BaseRenderer visibilityWindowHeight={height} visibilityWindowWidth={width} {...props} />;
};

const CustomScrollContainer = props => {
    const { scrollParent } = props;
    const { width, height } = useResizeDetector({ targetRef: scrollParent });

    return (
        <BaseRenderer
            visibilityWindowHeight={height}
            visibilityWindowWidth={width}
            {...props}
            root={scrollParent.current}
        />
    );
};

const InfiniteScroller = props => {
    const { useWindow = true } = props;
    return useWindow ? <WindowContainer {...props} scrollParent={null} /> : <CustomScrollContainer {...props} />;
};

/**
 * InfiniteScrollerV2 component - Efficient infinite scrolling with virtualization
 * @type {React.MemoExoticComponent<React.ForwardRefExoticComponent<InfiniteScrollerV2Props & React.RefAttributes<any>>>}
 */
const InfiniteScrollerV2 = memo(({ ref, ...props }) => <InfiniteScroller {...props} forwardRef={ref} />);

export default InfiniteScrollerV2;
