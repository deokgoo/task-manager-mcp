import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import KanbanColumn from './KanbanColumn';
import KanbanCard from './KanbanCard';
import { generateTaskNumbers } from '../utils/taskNumbering';
import { useTranslation } from 'react-i18next';

const COLUMNS = ['pending', 'in_progress', 'completed'];

function KanbanBoard({
  tasks,
  profileId,
  onTaskClick,
  onTaskStatusChange,
  globalFilter
}) {
  const { t } = useTranslation();
  const [activeTask, setActiveTask] = useState(null);

  // Generate task number mapping
  const taskNumberMap = useMemo(() => generateTaskNumbers(tasks), [tasks]);

  // Filter tasks by search query
  const filteredTasks = useMemo(() => {
    if (!globalFilter) return tasks;
    const query = globalFilter.toLowerCase();
    return tasks.filter(task =>
      task.name?.toLowerCase().includes(query) ||
      task.description?.toLowerCase().includes(query) ||
      task.id?.toLowerCase().includes(query)
    );
  }, [tasks, globalFilter]);

  // Group tasks by status
  const tasksByStatus = useMemo(() => {
    const grouped = {
      pending: [],
      in_progress: [],
      completed: []
    };

    filteredTasks.forEach(task => {
      const status = task.status || 'pending';
      if (grouped[status]) {
        grouped[status].push(task);
      } else {
        grouped.pending.push(task);
      }
    });

    return grouped;
  }, [filteredTasks]);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px of movement before starting drag
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Find which column a task belongs to
  const findTaskColumn = (taskId) => {
    for (const [status, statusTasks] of Object.entries(tasksByStatus)) {
      if (statusTasks.find(t => t.id === taskId)) {
        return status;
      }
    }
    return null;
  };

  // Handle drag start
  const handleDragStart = (event) => {
    const { active } = event;
    const task = tasks.find(t => t.id === active.id);
    setActiveTask(task);
  };

  // Handle drag end
  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeTaskId = active.id;
    const overId = over.id;

    // Find the source column (status)
    const sourceColumn = findTaskColumn(activeTaskId);

    // Determine destination column
    let destinationColumn;
    if (COLUMNS.includes(overId)) {
      // Dropped directly on a column
      destinationColumn = overId;
    } else {
      // Dropped on another task - find its column
      destinationColumn = findTaskColumn(overId);
    }

    // If status changed, update the task
    if (sourceColumn && destinationColumn && sourceColumn !== destinationColumn) {
      const task = tasks.find(t => t.id === activeTaskId);
      if (task && onTaskStatusChange) {
        await onTaskStatusChange(activeTaskId, destinationColumn);
      }
    }
  };

  // Handle drag cancel
  const handleDragCancel = () => {
    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
        {COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasksByStatus[status]}
            taskNumberMap={taskNumberMap}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>

      {/* Drag Overlay - Shows the card being dragged */}
      <DragOverlay>
        {activeTask ? (
          <div className="rotate-3 scale-105">
            <KanbanCard
              task={activeTask}
              taskNumber={taskNumberMap[activeTask.id] || '?'}
              isDragging={true}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

export default KanbanBoard;
