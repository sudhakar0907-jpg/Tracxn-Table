/**
 * Takes tree and level and expands tree up to that level
 * Works by reference
 */
import { isEmptyArray } from '@tracxn/utils';
import { computedObjectKey } from './constants';

const getExpendChildrenNodeList = node => {
    const { children = [], [computedObjectKey]: { isLastChildren, hideLinesIndicatorIndex = [] } = {} } = node;
    const visibleChildrenList = [];

    children.forEach(child => {
        const { expanded, [computedObjectKey]: { depth } = {} } = child;
        const updatedChild = child;
        const updatedHideLinesIndicatorIndex = [...hideLinesIndicatorIndex];

        // If the node is the last child, update the hideLinesIndicatorIndex
        if (isLastChildren) {
            updatedHideLinesIndicatorIndex.push(depth - 2);
            updatedChild[computedObjectKey].hideLinesIndicatorIndex = updatedHideLinesIndicatorIndex;
        } else if (!isEmptyArray(hideLinesIndicatorIndex)) {
            // If hideLinesIndicatorIndex is not empty, forward parent's hideLinesIndicatorIndex to child
            updatedChild[computedObjectKey].hideLinesIndicatorIndex = updatedHideLinesIndicatorIndex;
        }

        if (expanded) {
            visibleChildrenList.push(updatedChild, ...getExpendChildrenNodeList(updatedChild));
        } else {
            visibleChildrenList.push(updatedChild);
        }
    });

    return visibleChildrenList;
};

const openUpToLevel = (tree, level, visibleNodes = {}) => {
    if (level === 0) {
        return tree;
    }

    Object.assign(tree, { expanded: true });

    const { children = [] } = tree;
    children.forEach(child => {
        const { id } = child;
        // eslint-disable-next-line no-param-reassign
        visibleNodes[id] = child;
        if (level - 1 !== 0) {
            openUpToLevel(child, level - 1, visibleNodes);
        }
    });

    return tree;
};

export const getExpandedTreeList = tree => {
    const updatedTress = [];
    for (let i = 0; i < tree.length; i++) {
        updatedTress.push(tree[i]);
        // add expanded node Children list in updated tree
        if (tree[i].expanded) {
            updatedTress.push(...getExpendChildrenNodeList(tree[i]));
        }
    }
    return updatedTress;
};

/**
 * Process options provided to taxonomy and return modified tree
 * Works by reference
 */
export default function processInitialExpandedNodes(rows, tree, TaxonomyOptions) {
    const { openTreeUpToLevel, openTreeUpToLevelForIds } = TaxonomyOptions;
    const visibleNodes = {};
    let updatedTress = tree;
    // openTreeUpToLevel
    if (openTreeUpToLevel >= 0) {
        for (let i = 0; i < tree.length; i++) {
            const { id } = tree[i];
            visibleNodes[id] = tree[i];
            openUpToLevel(tree[i], openTreeUpToLevel, visibleNodes);
        }
    }

    // openTreeUpToLevelForIds
    if (openTreeUpToLevelForIds) {
        const ids = Object.keys(openTreeUpToLevelForIds);
        for (let i = 0; i < ids.length; i++) {
            if (!ids?.[i] || !rows?.[ids[i]]) throw new Error(`Missing data in the rows for the id: ${ids?.[i]}`);
            visibleNodes[ids[i]] = rows[ids[i]];
            openUpToLevel(rows[ids[i]], openTreeUpToLevelForIds[ids[i]], visibleNodes);
        }
    }

    if (openTreeUpToLevel >= 0 || openTreeUpToLevelForIds) {
        updatedTress = getExpandedTreeList(tree);
    }

    return { tree: updatedTress, visibleNodes };
}

const getVisibleChildrenLength = (children = []) => {
    let visibleNodes = children.length;
    children.forEach(({ children: subChildren = [], expanded }) => {
        if (expanded) {
            visibleNodes += getVisibleChildrenLength(subChildren);
        }
    });
    return visibleNodes;
};

export const onExpandCollapseNode = ({ rowTree, row, rowIndex }) => {
    const { children, expanded, parentKey: parentId } = row;
    if (children) {
        const updatedList = [...rowTree];

        if (expanded) {
            updatedList.splice(rowIndex + 1, getVisibleChildrenLength(rowTree[rowIndex].children));
        } else {
            updatedList.splice(rowIndex + 1, 0, ...getExpendChildrenNodeList(row));
        }

        updatedList[rowIndex].expanded = !expanded;
        const updateNode = { ...updatedList[rowIndex] }; // update object reference for re-render row
        updatedList[rowIndex] = updateNode;

        // update the reference of node inside parent children list to get expanded children depth on parent node expand or collapse
        if (parentId) {
            const parentIndex = updatedList.findIndex(({ id }) => id === parentId);

            if (parentIndex !== -1) {
                const childIndex = updatedList[parentIndex].children.findIndex(({ id }) => id === row.id);
                updatedList[parentIndex].children[childIndex] = updateNode; // updated modified row reference in parent children list
            }
        }
        return updatedList;
    }
    return rowTree;
};
