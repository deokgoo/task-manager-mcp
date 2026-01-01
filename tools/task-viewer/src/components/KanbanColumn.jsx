import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import KanbanCard from './KanbanCard';
import { cn } from '../lib/utils';
import { Circle, Clock, CheckCircle2 } from 'lucide-react';

const columnConfig = {
  pending: {
    title: 'Pending',
    icon: Circle,
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    headerColor: 'text-amber-400',
    iconColor: 'text-amber-500'
  },
  in_progress: {
    title: 'In Progress',
    icon: Clock,
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    headerColor: 'text-blue-400',
    iconColor: 'text-blue-500'
  },
  completed: {
    title: 'Completed',
    icon: CheckCircle2,
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    headerColor: 'text-green-400',
    iconColor: 'text-green-500'
  }
};

function KanbanColumn({ status, tasks, taskNumberMap, onTaskClick }) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  const config = columnConfig[status];
  const Icon = config.icon;
  const taskIds = tasks.map(task => task.id);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col min-h-[500px] rounded-xl border-2 transition-all duration-200",
        config.bgColor,
        config.borderColor,
        isOver && "ring-2 ring-offset-2 ring-offset-slate-900 ring-slate-400 border-slate-400"
      )}
    >
      {/* Column Header */}
      <div className={cn(
        "flex items-center justify-between p-4 border-b",
        config.borderColor
      )}>
        <div className="flex items-center gap-2">
          <Icon className={cn("h-5 w-5", config.iconColor)} />
          <h3 className={cn("font-semibold", config.headerColor)}>
            {config.title}
          </h3>
        </div>
        <span className={cn(
          "text-sm font-medium px-2 py-0.5 rounded-full",
          config.bgColor,
          config.headerColor
        )}>
          {tasks.length}
        </span>
      </div>

      {/* Cards Container */}
      <div className="flex-1 p-3 space-y-3 overflow-y-auto">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              taskNumber={taskNumberMap[task.id] || '?'}
              onClick={onTaskClick}
            />
          ))}
        </SortableContext>

        {/* Empty State */}
        {tasks.length === 0 && (
          <div className={cn(
            "flex flex-col items-center justify-center h-32 rounded-lg border-2 border-dashed",
            config.borderColor,
            "text-slate-500"
          )}>
            <Icon className="h-8 w-8 mb-2 opacity-50" />
            <p className="text-sm">No tasks</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default KanbanColumn;
