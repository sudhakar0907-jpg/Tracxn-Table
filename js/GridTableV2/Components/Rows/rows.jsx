import { useCallback } from 'react';
import InfiniteScroller from '../../../InfiniteScrollerV2';
import RowRenderer from './rowRenderer';
import { EMPTY_ARRAY, EMPTY_OBJECT } from '../../../../constant';

/**
 * Limited secondary/split row support
 * secondary/Split rows might not have full height border when text is not truncated to single line
 */
function Rows(props) {
    const {
        rows,
        isInfinite,
        infiniteScrollProps = EMPTY_OBJECT,
        rowDensity = 'comfortable',
        reorderKeys = EMPTY_ARRAY,
        rowRenderer = null,
        slim = false,
    } = props;

    const renderRow = useCallback(
        ({ item, index, itemRef }) => (
            <RowRenderer
                key={`${item.id}_${index + 1}`}
                {...props}
                rowRenderer={rowRenderer}
                slim={slim}
                rowDensity={rowDensity}
                reorderKeys={reorderKeys}
                row={item}
                idx={index}
                rowRef={itemRef}
            />
        ),
        [rowDensity, reorderKeys],
    );

    return isInfinite ? (
        <InfiniteScroller items={rows} {...infiniteScrollProps} getItemKey={(item, index) => `${item.id}_${index + 1}`}>
            {renderRow}
        </InfiniteScroller>
    ) : (
        rows.map((row, index) => renderRow({ index, item: row }))
    );
}

export default Rows;
