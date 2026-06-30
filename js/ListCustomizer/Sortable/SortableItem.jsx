import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortableItem = ({ id, children, disabled = false }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'grab',
        touchAction: 'none',
    };

    return (
        <div
            style={style}
            {...attributes}
            {...(disabled ? {} : listeners)}
            className="p-3 bg-white rounded-xl shadow border hover:bg-gray-50"
            ref={setNodeRef}>
            {children}
        </div>
    );
};

export default SortableItem;
