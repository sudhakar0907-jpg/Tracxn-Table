import { useEffect, useState, useRef, useCallback } from 'react';
import useScroll from './useScroll';

function areOverlapping(renderWindow, batchWindow) {
    if (batchWindow[0] < renderWindow[0]) {
        return batchWindow[1] > renderWindow[0];
    }
    return batchWindow[0] < renderWindow[1];
}

function initializeDimensions({ itemHeight, minItemHeight, batchSize, itemsCount }) {
    return () => {
        const totalBatches = Math.ceil(itemsCount / batchSize);
        const estimatedEmptyBatchHeight = Math.ceil((itemHeight || minItemHeight) * batchSize);
        const initial = [];
        for (let i = 0; i < totalBatches; i += 1) {
            initial[i] = { height: estimatedEmptyBatchHeight, width: null };
        }
        return initial;
    };
}

function initializeInitialVisibility({ containerHeight, itemHeight, minItemHeight, batchSize, itemsCount }) {
    return () => {
        const totalBatches = Math.ceil(itemsCount / batchSize);
        const estimatedInitialBatches = Math.ceil(containerHeight / ((itemHeight || minItemHeight) * batchSize));
        const initial = [];
        for (let i = 0; i < totalBatches; i += 1) {
            initial[i] = i < estimatedInitialBatches;
        }
        return initial;
    };
}

function useVisibility(initial = []) {
    const [visibility, setVisibility] = useState(initial);

    const wrappedSetVisibility = useCallback(newVisibility => {
        setVisibility(newVisibility);
    }, []);

    return [visibility, wrappedSetVisibility];
}

const useDimensions = (initialValue = []) => {
    const [dimensions, setDimension] = useState(initialValue);
    // Set state is async, we need a ref to store intermediate value
    const intermediate = useRef(null);
    const wrappedSetDimensions = useCallback((index, { width, height }) => {
        setDimension(currentDimensions => {
            const newDimensions = [...((intermediate && intermediate.current) || currentDimensions)];
            const { width: currentWidth, height: currentHeight } = newDimensions[index] || {};
            if (currentWidth !== width || height !== currentHeight) {
                newDimensions[index] = { width, height };
            }
            intermediate.current = newDimensions;
            return newDimensions;
        });
    }, []);

    return [dimensions, wrappedSetDimensions];
};

const useVisibilityAndDimension = ({
    root,
    containerHeight,
    minItemHeight,
    itemHeight,
    batchSize,
    virtualizationTriggerDistance,
    topOffset = 0,
    itemsCount,
}) => {
    const [dimensions, setDimension] = useDimensions(
        initializeDimensions({
            itemsCount,
            itemHeight,
            minItemHeight,
            batchSize,
        }),
    );
    const [visibility, setVisibility] = useVisibility(
        initializeInitialVisibility({
            itemsCount,
            containerHeight,
            itemHeight,
            minItemHeight,
            batchSize,
        }),
    );

    const scrollOffset = useScroll({ root, axis: 'y' });

    useEffect(() => {
        const visibleStart = scrollOffset - topOffset;
        const renderWindow = [
            visibleStart - virtualizationTriggerDistance,
            visibleStart + containerHeight + virtualizationTriggerDistance,
        ];
        const totalBatches = Math.ceil(itemsCount / batchSize);
        const estimatedHeight = Math.ceil(containerHeight / ((itemHeight || minItemHeight) * batchSize));
        let nextTotal = 0;
        const nextVisibility = [];
        for (let i = 0; i < totalBatches; i += 1) {
            const currentHeight = nextTotal;
            const nextHeight = nextTotal + (dimensions[i]?.height || estimatedHeight);
            nextVisibility[i] = areOverlapping(renderWindow, [currentHeight, nextHeight]);
            nextTotal = nextHeight;
        }

        const visibilityChanged = nextVisibility.some((e, i) => e !== visibility[i]);
        if (visibilityChanged) {
            setVisibility(nextVisibility);
        }
    }, [
        batchSize,
        containerHeight,
        setVisibility,
        dimensions,
        scrollOffset,
        topOffset,
        visibility,
        virtualizationTriggerDistance,
        itemsCount,
        setVisibility,
    ]);

    return [dimensions, visibility, setDimension];
};

export default useVisibilityAndDimension;
