import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

function TaskDetailView({ task, onBack, projectRoot, onNavigateToTask, taskIndex, allTasks, isHistorical = false, onEdit }) {
  const { t } = useTranslation();
  
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in an input or textarea
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }
      
      // Arrow key navigation
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (taskIndex > 0 && allTasks && allTasks[taskIndex - 1]) {
          onNavigateToTask(allTasks[taskIndex - 1].id);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (allTasks && taskIndex < allTasks.length - 1 && allTasks[taskIndex + 1]) {
          onNavigateToTask(allTasks[taskIndex + 1].id);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onBack();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [taskIndex, allTasks, onNavigateToTask, onBack]);
  
  if (!task) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const calculateTimeTaken = (created, completed) => {
    if (!created || !completed) return null;

    const start = new Date(created);
    const end = new Date(completed);
    const diffMs = end - start;
    
    if (diffMs < 0) return null;
    
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
    
    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);
    
    return parts.join(' ');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffa500',
      in_progress: '#3498db',
      completed: '#27ae60',
      blocked: '#e74c3c'
    };
    return colors[status] || '#666';
  };

  const getFileTypeIcon = (type) => {
    const icons = {
      CREATE: '➕',
      TO_MODIFY: '✏️',
      REFERENCE: '📖',
      DEPENDENCY: '🔗',
      OTHER: '📄'
    };
    return icons[type] || '📄';
  };

  return (
    <div className={`task-detail-view ${isHistorical ? 'historical' : ''}`}>
      <div className="task-detail-header">
        <h2>
          <span className="task-number">TASK {taskIndex + 1}</span>
          {task.name}
        </h2>
        <div className="header-buttons">
          <div className="nav-buttons">
            <button 
              className="nav-button prev-button"
              onClick={() => {
                if (taskIndex > 0 && allTasks && allTasks[taskIndex - 1]) {
                  onNavigateToTask(allTasks[taskIndex - 1].id);
                }
              }}
              disabled={!allTasks || taskIndex <= 0}
              title="Previous Task (← Arrow Key)"
            >
              ← Previous
            </button>
            <button 
              className="nav-button next-button"
              onClick={() => {
                if (allTasks && taskIndex < allTasks.length - 1 && allTasks[taskIndex + 1]) {
                  onNavigateToTask(allTasks[taskIndex + 1].id);
                }
              }}
              disabled={!allTasks || taskIndex >= allTasks.length - 1}
              title="Next Task (→ Arrow Key)"
            >
              Next →
            </button>
          </div>
          {!isHistorical && onEdit && (
            <button 
              className={`edit-button ${task.status === 'completed' ? 'disabled' : ''}`}
              onClick={task.status === 'completed' ? undefined : onEdit}
              disabled={task.status === 'completed'}
              title={task.status === 'completed' ? 'Cannot edit completed task' : 'Edit Task'}
            >
              ✏️ Edit Task
            </button>
          )}
          <button className="back-button" onClick={onBack}>
            ← {isHistorical ? 'Back to Task History' : 'Back to Tasks'}
          </button>
        </div>
      </div>
      
      <div className="task-detail-content">
        <div className="task-detail-section">
          <div className="detail-row">
            <span className="detail-label">Status:</span>
            <span className={`status-badge status-${task.status}`} style={{ backgroundColor: getStatusColor(task.status) }}>
              {task.status?.replace('_', ' ')}
            </span>
          </div>
          
          <div className="detail-row">
            <span className="detail-label">Agent:</span>
            <span className="detail-value">{task.agent || 'No agent assigned'}</span>
          </div>
          
          <div className="detail-row">
            <span className="detail-label">ID:</span>
            <span className="detail-value monospace">{task.id}</span>
          </div>
          
          <div className="detail-row">
            <span className="detail-label">Created:</span>
            <span className="detail-value">{formatDate(task.created)}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Updated:</span>
            <span className="detail-value">{formatDate(task.updated)}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Priority:</span>
            <span className="detail-value">
              <span style={{
                color: {
                  'Low': '#28a745',
                  'Medium': '#ffc107',
                  'High': '#fd7e14',
                  'Highest': '#dc3545'
                }[task.priority] || '#6c757d',
                fontWeight: 'bold'
              }}>
                {task.priority || 'N/A'}
              </span>
            </span>
          </div>

          {task.labels && task.labels.length > 0 && (
            <div className="detail-row">
              <span className="detail-label">Labels:</span>
              <span className="detail-value">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                  {task.labels.map((label, index) => (
                    <span key={index} style={{
                      backgroundColor: '#e9ecef',
                      color: '#495057',
                      fontSize: '12px',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      border: '1px solid #dee2e6'
                    }}>
                      {label}
                    </span>
                  ))}
                </div>
              </span>
            </div>
          )}

          {task.jiraLink && (
            <div className="detail-row">
              <span className="detail-label">Jira Link:</span>
              <span className="detail-value">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <a
                    href={task.jiraLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: '#0052cc',
                      textDecoration: 'none',
                      flex: 1
                    }}
                    onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
                    onMouseOut={(e) => e.target.style.textDecoration = 'none'}
                  >
                    🔗 {task.jiraLink}
                  </a>
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(task.jiraLink);
                        // Show a brief visual feedback
                        const button = document.activeElement;
                        const originalText = button.innerHTML;
                        button.innerHTML = '✅';
                        setTimeout(() => {
                          button.innerHTML = originalText;
                        }, 1000);
                      } catch (err) {
                        console.error('Failed to copy URL:', err);
                        // Fallback - show alert
                        alert(`URL copied to clipboard:\n${task.jiraLink}`);
                      }
                    }}
                    style={{
                      backgroundColor: '#f8f9fa',
                      border: '1px solid #dee2e6',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      color: '#495057'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.backgroundColor = '#e9ecef';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.backgroundColor = '#f8f9fa';
                    }}
                    title="Copy URL to clipboard"
                  >
                    📋
                  </button>
                </div>
              </span>
            </div>
          )}

          {task.completed && (
            <>
              <div className="detail-row">
                <span className="detail-label">Completed:</span>
                <span className="detail-value">{formatDate(task.completed)}</span>
              </div>
              {calculateTimeTaken(task.created, task.completed) && (
                <div className="detail-row">
                  <span className="detail-label">Total time taken:</span>
                  <span className="detail-value">{calculateTimeTaken(task.created, task.completed)}</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="task-detail-section">
          <h3>{t('description')}</h3>
          <div className="detail-content">{task.description || t('noDescriptionProvided')}</div>
        </div>

        {task.notes && (
          <div className="task-detail-section">
            <h3>Notes</h3>
            <div className="detail-content">{task.notes}</div>
          </div>
        )}

        {task.implementationGuide && (
          <div className="task-detail-section">
            <h3>Implementation Guide</h3>
            <div className="detail-content">{task.implementationGuide}</div>
          </div>
        )}

        {task.verificationCriteria && (
          <div className="task-detail-section">
            <h3>Verification Criteria</h3>
            <div className="detail-content">{task.verificationCriteria}</div>
          </div>
        )}

        {task.summary && (
          <div className="task-detail-section">
            <h3>Summary</h3>
            <div className="detail-content">{task.summary}</div>
          </div>
        )}

        {task.analysisResult && (
          <div className="task-detail-section">
            <h3>Analysis Result</h3>
            <div className="detail-content">{task.analysisResult}</div>
          </div>
        )}

        {task.dependencies && task.dependencies.length > 0 && (
          <div className="task-detail-section">
            <h3>Dependencies</h3>
            <div className="dependencies-list">
              {task.dependencies.map((dep, idx) => {
                // Handle both string IDs and object dependencies
                let depId, depName;
                if (typeof dep === 'string') {
                  depId = dep;
                  depName = null;
                } else if (dep && typeof dep === 'object') {
                  depId = dep.taskId || dep.id;
                  depName = dep.name;
                } else {
                  return null;
                }
                
                console.log('Dependency:', dep, 'depId:', depId);
                console.log('All tasks:', allTasks);
                
                // Find the task number for this dependency
                const depTaskIndex = allTasks ? allTasks.findIndex(t => t.id === depId) : -1;
                const taskNumber = depTaskIndex >= 0 ? `TASK ${depTaskIndex + 1}` : 'TASK ?';
                
                console.log('Found task index:', depTaskIndex, 'Task number:', taskNumber);
                
                return (
                  <span 
                    key={idx}
                    className="task-number dependency-badge"
                    onClick={() => onNavigateToTask(depId)}
                    title={`${depId}${depName ? ` - ${depName}` : ''}`}
                  >
                    {taskNumber}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {task.relatedFiles && task.relatedFiles.length > 0 && (
          <div className="task-detail-section">
            <h3>Related Files</h3>
            <div className="related-files-list">
              {task.relatedFiles.map((file, idx) => (
                <div key={idx} className="related-file-item">
                  <span className="file-type-icon">{getFileTypeIcon(file.type)}</span>
                  <div className="file-info">
                    <div 
                      className="file-path monospace file-link"
                      onClick={(e) => {
                        // Copy the full file path to clipboard
                        const fullPath = projectRoot ? `${projectRoot}/${file.path}` : file.path;
                        navigator.clipboard.writeText(fullPath);
                        
                        // Show feedback
                        const element = e.currentTarget;
                        element.classList.add('copied');
                        setTimeout(() => {
                          element.classList.remove('copied');
                        }, 2000);
                      }}
                      title={projectRoot ? `Click to copy: ${projectRoot}/${file.path}` : `Click to copy: ${file.path}`}
                    >
                      {file.path}
                    </div>
                    {file.description && (
                      <div className="file-description">{file.description}</div>
                    )}
                    {(file.lineStart || file.lineEnd) && (
                      <div className="file-lines">
                        Lines: {file.lineStart || '?'} - {file.lineEnd || '?'}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="keyboard-shortcuts-hint">
          <span className="shortcut-label">Keyboard shortcuts:</span>
          <span className="shortcut-item">← Previous</span>
          <span className="shortcut-item">→ Next</span>
          <span className="shortcut-item">ESC Back to list</span>
        </div>
      </div>
    </div>
  );
}

export default TaskDetailView;