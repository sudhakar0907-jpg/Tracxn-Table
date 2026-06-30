import SimpleLoader from '../../SimpleLoader';

const defaultInfiniteScrollProps = {
    minItemHeight: 20,
    virtualizationTriggerDistance: 2000,
    visibilityWindowHeight: 4000,
    loader: (
        <div
            style={{
                background: 'white',
                position: 'relative',
                padding: 1,
                zIndex: 4,
            }}>
            <SimpleLoader />
        </div>
    ),
    loadMoreBufferDistance: 2500,
};

export default defaultInfiniteScrollProps;
