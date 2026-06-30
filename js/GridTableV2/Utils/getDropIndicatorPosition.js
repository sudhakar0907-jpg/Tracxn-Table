const getDropIndicatorPosition = ({ isGrabbed, items, key, activeId, overId }) => {
    if (!(isGrabbed && overId === key && overId !== activeId)) return null;
    return items.indexOf(activeId) > items.indexOf(overId) ? 'left' : 'right';
};

export default getDropIndicatorPosition;
