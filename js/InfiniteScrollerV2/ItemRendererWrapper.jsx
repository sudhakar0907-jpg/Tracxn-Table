import { memo } from 'react';

const ItemRendererWrapper = ({ item = null, index = null, itemRef = undefined, RenderItem }) => (
    <RenderItem item={item} index={index} itemRef={itemRef} />
);

export default memo(({ ref, ...props }) => <ItemRendererWrapper {...props} itemRef={ref} />);
