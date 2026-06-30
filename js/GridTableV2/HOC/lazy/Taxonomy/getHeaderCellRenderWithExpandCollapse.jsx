import DefaultHeaderCellRenderer from '../../../Utils/DefaultHeaderCellRenderer';

const getExpandCollapseNode = (expanded, expandCollapse) => {
    if (typeof expandCollapse === 'function') return expandCollapse(expanded);
    return expanded ? 'Collapse All [-]' : 'Expand All [+]';
};

/* eslint-disable react/prop-types */
function TaxonomyHeaderCellRenderer(
    HeaderCellRenderer,
    expanded,
    onExpandAllToggle,
    taxonomyShowExpandCollapseToggleOption,
) {
    const expandCollapseNode = getExpandCollapseNode(expanded, taxonomyShowExpandCollapseToggleOption);

    // eslint-disable-next-line react/prop-types
    return ({ headerCell, headerCellIndex, columns }) => (
        <>
            <span className="comp--gridtable__full-max-width txn--display-inline-block txn--vertical-align-middle txn--padding-right-8">
                {HeaderCellRenderer ? (
                    <HeaderCellRenderer headerCellIndex={headerCellIndex} headerCell={headerCell} columns={columns} />
                ) : (
                    <DefaultHeaderCellRenderer name={headerCell.name} truncateText={1} />
                )}
            </span>
            <span
                className="txn--display-inline-block txn--vertical-align-middle txn--text-color-curious-blue txn--font-regular txn--position-relative comp--gridtable__z-index-1"
                onClick={onExpandAllToggle}
                tabIndex="0"
                role="button"
                onKeyPress={e => {
                    if (e.which === 13) {
                        onExpandAllToggle();
                    }
                }}>
                {expandCollapseNode}
            </span>
        </>
    );
}

export default TaxonomyHeaderCellRenderer;
/* eslint-enable react/prop-types */
