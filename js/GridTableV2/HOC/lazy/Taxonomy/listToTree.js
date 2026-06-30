import { isExisty } from '@tracxn/utils';
import { computedObjectKey } from './constants';

const setNodeDepth = ({ node, list, locations, parent }) => {
    if (isExisty(node[computedObjectKey].depth)) {
        return;
    }
    const parentKey = node[parent];
    const updatedNode = node;

    if (parentKey && !list[locations[parentKey]][computedObjectKey].depth) {
        setNodeDepth({ node: list[locations[parentKey]], list, locations, parent });
    }
    if (parentKey) {
        const { depth: parentDepth } = list[locations[parentKey]][computedObjectKey];
        updatedNode[computedObjectKey].depth = parentDepth + 1;
    } else {
        updatedNode[computedObjectKey].depth = 0;
    }
};

/**
 * Convert flat structured list of objects with 'parentKey' keys to tree structure
 * containing nested 'children' key
 *
 * @param {Array} listOfObjects List of objects where each object contains `parentKey` key
 *
 * @returns {Array} List of objects where each object contains nested 'children' organized by `parentKey` key
 */
function ListToTree(listOfObjects, id = 'id', parent = 'parentKey') {
    const list = listOfObjects;
    const locations = {};
    const tree = [];

    for (let i = 0; i < list.length; i += 1) {
        locations[list[i][id]] = i;
        list[i].children = [];
        list[i][computedObjectKey] = {};
    }

    for (let i = 0; i < list.length; i += 1) {
        const node = list[i];
        const { _parentKey: pkDeprecated } = node;
        const pkNew = node[parent];
        const parentKey = pkDeprecated || pkNew;

        // Remove deprecated key and replace with new one
        delete node._parentKey; // eslint-disable-line no-underscore-dangle
        node[parent] = parentKey;

        // Set node depth
        setNodeDepth({ node, list, locations, parent });
        // Everything works by reference here, when we update list, tree variable is also updated
        if (parentKey) {
            node[computedObjectKey].isLastChildren = true;

            // if you have dangling branches check that locations[node.parentKey] exists
            if (list[locations[parentKey]].children.length) {
                // remove last child isLastChildren key
                const lastChildIndex = list[locations[parentKey]].children.length - 1;
                delete list[locations[parentKey]].children[lastChildIndex][computedObjectKey].isLastChildren;
            }
            list[locations[parentKey]].children.push(node);
        } else {
            tree.push(node);
        }
    }
    return tree;
}

export default ListToTree;
