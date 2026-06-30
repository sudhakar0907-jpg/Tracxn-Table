const getOrderedKeys = (event = {}, reorderKeys = []) => {
    const { active, over } = event;

    const updatedReorderKeys = [...reorderKeys];

    const indexToRemove = updatedReorderKeys.indexOf(active.id);
    const indexToInsert = updatedReorderKeys.indexOf(over.id);

    if (indexToRemove !== -1) {
        // Remove 'active' item from the array
        updatedReorderKeys.splice(indexToRemove, 1);
        // Insert 'active' item at index of 'over' item
        updatedReorderKeys.splice(indexToInsert, 0, active.id);
    }

    return updatedReorderKeys;
};

export default getOrderedKeys;
