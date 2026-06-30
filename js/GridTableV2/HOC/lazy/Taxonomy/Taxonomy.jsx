import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMPTY_FUNCTION, EMPTY_OBJECT } from '../../../../../constant';
import '../../../../../stylesheets/GridTableV2/HOC/Taxonomy.scss';
import { defaultOptions as DEFAULT_TAXONOMY_OPTIONS } from './constants';
import getHeaderCellRenderWithExpandCollapse from './getHeaderCellRenderWithExpandCollapse';
import listToTree from './listToTree';
import processInitialExpandedNodes, { getExpandedTreeList, onExpandCollapseNode } from './processInitialExpandedNodes';
import TaxonomyRowCellRenderer from './taxonomyRowCellRenderer';
import TaxonomyRowRenderer from './taxonomyRowRenderer';

/**
 * @typedef {import('../../../GridTable').GridTableV2Props & {
 *   taxonomyBackground?: boolean
 *   taxonomyLines?: boolean
 *   taxonomyShowExpandCollapseToggleOption?: boolean
 *   taxonomyDefaultExpandOptions?: Object
 *   taxonomyOnExpandCollapse?: (args: Object) => void
 *   taxonomyOnVisibleNodesChange?: (nodes: Object) => void
 *   virtualizeRows?: boolean
 * }} WithTaxonomyProps
 */

const updateRowVisibleChildren = (row, expanded, visibleNodes) => {
    const { children = [] } = row;
    let updatedVisibleNodes = { ...visibleNodes };
    children.forEach(child => {
        const { id } = child;
        if (expanded) updatedVisibleNodes[id] = child;
        else delete updatedVisibleNodes[id];
        if (child.expanded) {
            updatedVisibleNodes = updateRowVisibleChildren(child, expanded, updatedVisibleNodes);
        }
    });
    return updatedVisibleNodes;
};
/**
 * Taxonomy
 *
 * Warning:
 *    - Change the reference of the row object when some content changes
 *
 * Note: rows work by reference (avoiding creating tree on every re-render to improve performance)
 *
 * @param {React.ComponentType<WithTaxonomyProps>} Child - Component to wrap
 * @returns {React.FC<WithTaxonomyProps>} Enhanced component with taxonomy support
 */
function withTaxonomy(Child) {
    /**
     * @type {React.FC<WithTaxonomyProps>}
     */
    function Taxonomy({
        rows: propRows,
        columns,
        taxonomyBackground = true,
        taxonomyLines = true,
        taxonomyShowExpandCollapseToggleOption = true,
        taxonomyDefaultExpandOptions = EMPTY_OBJECT,
        taxonomyOnExpandCollapse = EMPTY_FUNCTION,
        infiniteScrollProps = EMPTY_OBJECT,
        taxonomyOnVisibleNodesChange = EMPTY_FUNCTION,
        virtualizeRows = true,
        ...rest
    }) {
        const [rowTree, setRowTree] = useState([]);
        const [collapseStatus, setCollapseStatus] = useState('collapsed');

        const rowsRef = useRef(propRows);
        const visibleNodesRef = useRef({});
        const prevRowsRef = useRef(propRows);

        useEffect(() => {
            const TaxonomyOptions = { ...DEFAULT_TAXONOMY_OPTIONS, ...taxonomyDefaultExpandOptions };
            const { tree, visibleNodes: initialVisibleNodes } = processInitialExpandedNodes(
                propRows,
                listToTree(Object.values(propRows)),
                TaxonomyOptions,
            );

            rowsRef.current = propRows;
            visibleNodesRef.current = initialVisibleNodes;
            setRowTree(tree);
            setCollapseStatus(Object.values(propRows).every(r => r.expanded) ? 'expanded' : 'collapsed');
            taxonomyOnVisibleNodesChange(Object.values(initialVisibleNodes));
        }, []);

        useEffect(() => {
            if (propRows !== prevRowsRef.current) {
                Object.keys(propRows).forEach(id => {
                    // Keep the reference of the row to prevent infinite scroll re-render
                    Object.assign(propRows[id], {
                        expanded:
                            propRows[id].expanded === undefined
                                ? prevRowsRef.current[id] && prevRowsRef.current[id].expanded
                                : propRows[id].expanded,
                    });
                });

                const tree = listToTree(Object.values(propRows));
                rowsRef.current = propRows;
                setRowTree(getExpandedTreeList(tree));
                prevRowsRef.current = propRows;
            }
        }, [propRows]);

        const onExpandAllToggle = useCallback(() => {
            const currentRows = rowsRef.current;
            const nextExpanded = collapseStatus === 'collapsed' ? 'expanded' : 'collapsed';
            const updatedRows = { ...currentRows };
            Object.keys(updatedRows).forEach(id => {
                updatedRows[id] = { ...updatedRows[id], expanded: false };
            });
            const { tree, visibleNodes: newVisibleNodes } = processInitialExpandedNodes(
                updatedRows,
                listToTree(Object.values(updatedRows)),
                {
                    openTreeUpToLevel: nextExpanded === 'expanded' ? Number.MAX_SAFE_INTEGER : 0,
                },
            );
            rowsRef.current = updatedRows;
            visibleNodesRef.current = newVisibleNodes;
            setCollapseStatus(nextExpanded);
            setRowTree(tree);
            taxonomyOnExpandCollapse(updatedRows, nextExpanded);
            taxonomyOnVisibleNodesChange(Object.values(newVisibleNodes));
        }, [collapseStatus, taxonomyOnExpandCollapse, taxonomyOnVisibleNodesChange]);

        const onExpandCollapse = useCallback(
            (row, rowIndex) => {
                setRowTree(currentRowTree => onExpandCollapseNode({ rowTree: currentRowTree, row, rowIndex }));
                let updatedVisibleNodes = { ...visibleNodesRef.current };
                const { id: rowId, expanded } = row;
                if (rowId) {
                    updatedVisibleNodes = updateRowVisibleChildren(row, !expanded, updatedVisibleNodes);
                }
                visibleNodesRef.current = updatedVisibleNodes;
                // When specific row is expanded/collapsed, send that specific row as array to match with expandAll/collapseAll
                taxonomyOnExpandCollapse([row]);
                taxonomyOnVisibleNodesChange(Object.values(updatedVisibleNodes));
            },
            [taxonomyOnExpandCollapse, taxonomyOnVisibleNodesChange],
        );

        const getColumnsWithTaxonomyFormatter = useCallback(() => {
            const firstVisibleColumn = columns.findIndex(c => !c.hidden);
            return columns.map((c, i) =>
                i === firstVisibleColumn
                    ? {
                          minWidth: 100,
                          ...c,
                          rowCellRenderer: props => TaxonomyRowCellRenderer(props, c.rowCellRenderer, onExpandCollapse),
                          headerCellRenderer: taxonomyShowExpandCollapseToggleOption
                              ? getHeaderCellRenderWithExpandCollapse(
                                    c.headerCellRenderer,
                                    collapseStatus === 'expanded',
                                    onExpandAllToggle,
                                    taxonomyShowExpandCollapseToggleOption,
                                )
                              : undefined,
                      }
                    : c,
            );
        }, [columns, taxonomyShowExpandCollapseToggleOption, collapseStatus, onExpandCollapse, onExpandAllToggle]);

        const getRowRenderer = useCallback(
            props => (
                <TaxonomyRowRenderer {...props} taxonomyBackground={taxonomyBackground} taxonomyLines={taxonomyLines} />
            ),
            [taxonomyBackground, taxonomyLines],
        );

        const memoizedColumns = useMemo(() => getColumnsWithTaxonomyFormatter(), [getColumnsWithTaxonomyFormatter]);
        const memoizedRowRenderer = useMemo(() => getRowRenderer, [getRowRenderer]);

        return (
            <Child
                {...rest}
                rows={rowTree}
                totalRows={rowTree.length}
                columns={memoizedColumns}
                rowRenderer={memoizedRowRenderer}
                infiniteScrollProps={infiniteScrollProps}
                virtualizeRows={virtualizeRows}
            />
        );
    }

    return Taxonomy;
}

export default withTaxonomy;
