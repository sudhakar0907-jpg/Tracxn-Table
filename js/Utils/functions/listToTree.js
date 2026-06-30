/**
 * Convert flat structured list of objects with 'parentKey' keys to tree structure
 * containing nested 'children' key
 *
 * @param {Array} listOfObjects List of objects where each object contains `parentKey` key
 *
 * @returns {Array} List of objects where each object contains nested 'children' organized by `parentKey` key
 */

function listToTree(listOfObjects, id = 'id', parent = 'parentKey') {
    const list = listOfObjects;
    const locations = {};
    const tree = [];

    for (let i = 0; i < list.length; i += 1) {
        locations[list[i][id]] = i;
        list[i].children = [];
    }

    for (let i = 0; i < list.length; i += 1) {
        const node = list[i];
        const { _parentKey: pkDeprecated } = node;
        const pkNew = node[parent];
        const parentKey = pkDeprecated || pkNew;

        // Remove deprecated key and replace with new one
        delete node._parentKey; // eslint-disable-line no-underscore-dangle
        node[parent] = parentKey;

        // Everything works by reference here, when we update list, tree variable is also updated
        if (parentKey) {
            // if you have dangling branches check that locations[node.parentKey] exists
            list[locations[parentKey]].children.push(node);
        } else {
            tree.push(node);
        }
    }

    return tree;
}

export default listToTree;
