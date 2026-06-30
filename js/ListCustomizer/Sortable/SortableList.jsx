import { useState } from 'react';
import { DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import SortableItem from './SortableItem';

/**
 * Combined SortableList:
 * - Manages DndContext
 * - Handles reordering
 * - Renders sortable items
 */
const SortableList = ({ items, getId = item => item.id, renderItem, handleReorder }) => {
    const [activeId, setActiveId] = useState(null);
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const handleDragStart = event => {
        setActiveId(event.active.id);
    };
    const handleDragEnd = event => {
        setActiveId(null);
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = items.findIndex(item => getId(item) === active.id);
        const newIndex = items.findIndex(item => getId(item) === over.id);

        const targetItem = items[newIndex];

        // Prevent non-frozen items from being dropped on or above frozen items
        if (targetItem.frozen) {
            return;
        }

        const newOrder = arrayMove(items, oldIndex, newIndex);
        handleReorder?.(newOrder);
    };

    return (
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map(getId)}>
                {items.map((item, index) => (
                    <SortableItem key={getId(item)} id={getId(item)} disabled={item.frozen}>
                        {renderItem(item, index)}
                    </SortableItem>
                ))}
            </SortableContext>

            <DragOverlay>
                {activeId ? (
                    <SortableItem id={activeId}>
                        {renderItem(
                            items.find(i => getId(i) === activeId),
                            items.findIndex(i => getId(i) === activeId),
                        )}
                    </SortableItem>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
};

export default SortableList;
