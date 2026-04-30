import React, { useState, useEffect } from 'react';
import { usePipelineStore } from '../stores/pipelineStore';

export default function Monitoring() {
  const { jobStatus } = usePipelineStore();
  const [expandedStage, setExpandedStage] = useState<number | null>(null);

  if (!jobStatus) {
    return null;
  }

  const elapsedSeconds = Math.floor((Date.now() - jobStatus.startTime.getTime()) / 1000);
  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;

  const getEstimatedTimeRemaining = () => {
    if (jobStatus.progress === 0) return 'Calculating...';
    const totalEstimated = (elapsedSeconds / jobStatus.progress) * 100;
    const remaining = Math.floor((totalEstimated - elapsedSeconds) / 60);
    return remaining > 0 ? `~${remaining} min` : 'Almost done';
  };

  const formatDuration = (ms?: number) => {
    if (!ms) return '-';
    const secs = Math.floor(ms / 1000);
    if (secs < 60) return `${secs}s`;
    const mins = Math.floor(secs / 60);
    return `${mins}m ${secs % 60}s`;
  };

  return (
    <div className="card" style={{ backgroundColor: '#f0f9ff', borderColor: '#06b6d4' }}>
      <div className="card-header" style={{ borderBottomColor: '#06b6d4' }}>
        <h3 style={{ margin: 0, color: 'var(--info)' }}>📊 Real-Time Monitoring</h3>
      </div>
      <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
          <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <p className="text-muted" style={{ marginBottom: '4px' }}>Status</p>
            <div style={{ fontSize: '1.25rem', fontWeight: 600, textTransform: 'capitalize', color: jobStatus.status === 'running' ? 'var(--info)' : jobStatus.status === 'completed' ? 'var(--success)' : 'var(--error)' }}>
              {jobStatus.status === 'running' && <span style={{ marginRight: '8px', display: 'inline-block' }} className="spinner" />}
              {jobStatus.status}
            </div>
          </div>

          <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <p className="text-muted" style={{ marginBottom: '4px' }}>Elapsed Time</p>
            <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
              {hours > 0 && `${hours}h `}
              {minutes}m {seconds}s
            </p>
          </div>

          <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <p className="text-muted" style={{ marginBottom: '4px' }}>Est. Time Remaining</p>
            <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
              {getEstimatedTimeRemaining()}
            </p>
          </div>

          <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <p className="text-muted" style={{ marginBottom: '4px' }}>Current Stage</p>
            <p style={{ margin: 0, fontSize: '1rem', fontWeight: 500 }}>
              {jobStatus.currentStage}
            </p>
          </div>
        </div>

        <div style={{ marginBottom: 'var(--spacing-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
            <p style={{ margin: 0, fontWeight: 500 }}>Overall Progress</p>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--secondary)' }}>
              {jobStatus.progress}%
            </span>
          </div>
          <div className="progress" style={{ marginBottom: 0 }}>
            <div
              className="progress-bar"
              style={{
                width: `${jobStatus.progress}%`,
                background: jobStatus.progress === 100
                  ? 'linear-gradient(90deg, var(--success), var(--success))'
                  : 'linear-gradient(90deg, var(--secondary), var(--info))',
              }}
            />
          </div>
        </div>

        {jobStatus.stages.length > 0 && (
          <div>
            <p style={{ margin: 'var(--spacing-lg) 0 var(--spacing-md) 0', fontWeight: 600 }}>Stage Details</p>
            {jobStatus.stages.map((stage, idx) => (
              <div key={idx} style={{ marginBottom: 'var(--spacing-md)' }}>
                <div
                  onClick={() => setExpandedStage(expandedStage === idx ? null : idx)}
                  style={{
                    cursor: 'pointer',
                    padding: 'var(--spacing-md)',
                    backgroundColor: stage.status === 'completed' ? 'rgba(16, 185, 129, 0.05)' : stage.status === 'running' ? 'rgba(59, 130, 246, 0.05)' : 'white',
                    border: `1px solid ${stage.status === 'completed' ? 'var(--success)' : stage.status === 'running' ? 'var(--secondary)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', flex: 1 }}>
                    <span style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      color: 'white',
                      backgroundColor: stage.status === 'completed' ? 'var(--success)' : stage.status === 'running' ? 'var(--secondary)' : 'var(--border)',
                      flexShrink: 0,
                    }}>
                      {stage.status === 'completed' && '✓'}
                      {stage.status === 'running' && <span className="spinner" style={{ width: '12px', height: '12px', borderWidth: '1px' }} />}
                      {stage.status === 'pending' && '○'}
                      {stage.status === 'failed' && '✗'}
                    </span>
                    <div>
                      <p style={{ margin: 0, fontWeight: 500 }}>{stage.name}</p>
                      <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>
                        {formatDuration(stage.duration)}
                      </p>
                    </div>
                  </div>
                  <span style={{ fontSize: '1.2rem' }}>{expandedStage === idx ? '▼' : '▶'}</span>
                </div>

                {expandedStage === idx && (
                  <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'white', borderRadius: '0 0 var(--radius-md) var(--radius-md)', borderLeft: `3px solid ${stage.status === 'completed' ? 'var(--success)' : stage.status === 'running' ? 'var(--secondary)' : 'var(--border)'}`, marginTop: '-1px' }}>
                    {stage.status === 'running' && (
                      <div style={{ marginBottom: 'var(--spacing-md)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-sm)' }}>
                          <span className="text-muted">Progress</span>
                          <span style={{ fontWeight: 600, color: 'var(--secondary)' }}>{stage.progress}%</span>
                        </div>
                        <div className="progress" style={{ marginBottom: 0 }}>
                          <div className="progress-bar" style={{ width: `${stage.progress}%` }} />
                        </div>
                      </div>
                    )}
                    {stage.errorMessage && (
                      <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--radius-md)', color: 'var(--error)' }}>
                        <p style={{ margin: 0, fontWeight: 500 }}>Error:</p>
                        <p style={{ margin: '4px 0 0 0', fontSize: '0.875rem' }}>{stage.errorMessage}</p>
                      </div>
                    )}
                    <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>
                      {stage.status === 'completed' && `Completed in ${formatDuration(stage.duration)}`}
                      {stage.status === 'running' && 'Currently processing...'}
                      {stage.status === 'pending' && 'Waiting to start'}
                      {stage.status === 'failed' && 'Processing failed'}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {jobStatus.status === 'running' && (
          <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 'var(--radius-md)', marginTop: 'var(--spacing-lg)' }}>
            <p style={{ margin: 0, fontWeight: 500, marginBottom: '4px' }}>ℹ️ Auto-refreshing every 5 seconds</p>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>You'll receive email updates at key milestones</p>
          </div>
        )}
      </div>
    </div>
  );
}
