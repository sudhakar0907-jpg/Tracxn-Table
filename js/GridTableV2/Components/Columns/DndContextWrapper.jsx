import { useCallback, useEffect, useState } from 'react';
import { DndContext, DragOverlay, MouseSensor, pointerWithin, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import GrabbedItem from './GrabbedItem';

const DndContextWrapper = props => {
    const { children, columns, onDragEnd, items, setItems } = props;

    const [activeId, setActiveId] = useState(null);
    const [overId, setOverId] = useState(null);
    const [isGrabbed, setIsGrabbed] = useState(false);
    const [freezeIndex, setFreezeIndex] = useState(-1);

    const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 4 } }));

    useEffect(() => {
        columns.forEach(({ sticky } = {}, index) => {
            if (sticky) {
                setFreezeIndex(index);
            }
        });

        return () => {
            setFreezeIndex(-1);
        };
    }, [columns]);

    const handleDragStart = useCallback(event => {
        const { active } = event;

        setActiveId(active.id);
        setIsGrabbed(true);
    }, []);

    const handleDragMove = useCallback(event => {
        const { over } = event;

        setOverId(over?.id || null);
    }, []);

    const handleDragEnd = useCallback(
        event => {
            const { active, over } = event;

            setIsGrabbed(false);
            if (!over || items.indexOf(over.id) <= freezeIndex) return;

            if (active.id !== over.id) {
                setItems(list => {
                    const oldIndex = list.indexOf(active.id);
                    const newIndex = list.indexOf(over.id);

                    return arrayMove(list, oldIndex, newIndex);
                });
            }
            onDragEnd(event);
        },
        [freezeIndex, items],
    );

    return (
        <DndContext
            sensors={sensors}
            autoScroll={{
                threshold: {
                    // Left and right 10% of the scroll container activate scrolling
                    x: 0.1,
                    // Top and bottom disable scrolling
                    y: Infinity,
                },
            }}
            collisionDetection={pointerWithin}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}>
            <SortableContext items={items} strategy={horizontalListSortingStrategy}>
                {children({ items, activeId, overId, isGrabbed, freezeIndex })}
            </SortableContext>
            <DragOverlay>
                {activeId ? <GrabbedItem column={columns.find(column => column.key === activeId)} /> : null}
            </DragOverlay>
        </DndContext>
    );
};

export default DndContextWrapper;
