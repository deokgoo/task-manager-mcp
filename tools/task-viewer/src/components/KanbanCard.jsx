import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { cn } from '../lib/utils';
import { GripVertical, Clock, CheckCircle2, Circle } from 'lucide-react';

const statusConfig = {
  pending: {
    variant: 'pending',
    icon: Circle,
    label: 'Pending'
  },
  in_progress: {
    variant: 'inProgress',
    icon: Clock,
    label: 'In Progress'
  },
  completed: {
    variant: 'completed',
    icon: CheckCircle2,
    label: 'Completed'
  }
};

function KanbanCard({ task, taskNumber, onClick, isDragging: externalIsDragging }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const config = statusConfig[task.status] || statusConfig.pending;
  const StatusIcon = config.icon;
  const isCurrentlyDragging = isDragging || externalIsDragging;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        "cursor-pointer hover:border-slate-500 transition-all duration-200",
        "bg-slate-800/80 backdrop-blur-sm",
        isCurrentlyDragging && "opacity-50 shadow-2xl scale-105 rotate-2 z-50",
        !isCurrentlyDragging && "hover:shadow-lg hover:-translate-y-0.5"
      )}
      onClick={() => onClick?.(task)}
    >
      <CardHeader className="p-3 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing p-1 -ml-1 rounded hover:bg-slate-700/50 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <GripVertical className="h-4 w-4 text-slate-500" />
            </div>
            <span className="text-xs font-mono text-slate-500 shrink-0">
              #{taskNumber}
            </span>
          </div>
          <Badge variant={config.variant} className="shrink-0">
            <StatusIcon className="h-3 w-3 mr-1" />
            {config.label}
          </Badge>
        </div>
        <CardTitle className="text-sm font-medium line-clamp-2 mt-2">
          {task.name}
        </CardTitle>
        {task.description && (
          <CardDescription className="text-xs line-clamp-2 mt-1">
            {task.description}
          </CardDescription>
        )}
      </CardHeader>

      {/* Footer with metadata */}
      <div className="px-3 pb-3 flex items-center justify-between text-xs text-slate-500">
        {task.assignedAgent && (
          <span className="truncate max-w-[120px]" title={task.assignedAgent}>
            {task.assignedAgent.replace('.md', '').replace('.yaml', '')}
          </span>
        )}
        {task.dependencies?.length > 0 && (
          <span className="text-slate-600">
            {task.dependencies.length} deps
          </span>
        )}
      </div>
    </Card>
  );
}

export default KanbanCard;
