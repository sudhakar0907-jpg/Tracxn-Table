const getBorderRadius = ({
    classNamePrefix = 'txn',
    corners,
    type,
    borderTypesConfig,
    defaultBorderType,
    defaultClassName = '',
    borderClearClassName = ' txn--border-radius-clear',
}) => {
    if (type === defaultBorderType) return defaultClassName;
    if (type === 'squared') return borderClearClassName;

    let classes = '';
    corners.forEach(corner => {
        classes += ` ${classNamePrefix}--border-${corner}-radius-${borderTypesConfig[type]}`;
    });
    return classes;
};

export default getBorderRadius;
