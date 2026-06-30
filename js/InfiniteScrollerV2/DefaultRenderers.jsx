export const DefaultRenderContainer = ({ children = null, forwardRef = undefined }) => (
    <div ref={forwardRef}>{children}</div>
);

// eslint-disable-next-line no-unused-vars
export const DefaultRenderItem = ({ item = null, index = null }) => item;
