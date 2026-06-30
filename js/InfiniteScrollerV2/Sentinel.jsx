/* eslint-disable react/prop-types */
import { createElement, useRef, useCallback } from 'react';
import 'intersection-observer';

const Sentinel = ({ loadMoreBufferDistance, loadMore, loader, wrapperElement, items, batchSize, root }) => {
    const observer = useRef();
    const loadMoreElementRef = useCallback(
        node => {
            if (observer.current) observer.current.disconnect();
            const options = {
                root: root || null,
                rootMargin: `0px 0px ${loadMoreBufferDistance}px 0px`,
                threshold: 0,
            };

            // eslint-disable-next-line compat/compat
            observer.current = new IntersectionObserver(([{ isIntersecting }]) => {
                if (isIntersecting) {
                    loadMore({ from: items.length, size: batchSize });
                }
            }, options);
            if (node) observer.current.observe(node);
        },
        [loadMoreBufferDistance, batchSize, items, loadMore, root],
    );

    return createElement(
        wrapperElement,
        {
            ref: loadMoreElementRef,
        },
        loader,
    );
};

export default Sentinel;
