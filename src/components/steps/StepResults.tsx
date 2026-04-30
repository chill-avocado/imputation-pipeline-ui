import React, { useState, useEffect } from 'react';
import { usePipelineStore } from '../../stores/pipelineStore';
import { pipelineApi } from '../../api/client';
import Monitoring from '../Monitoring';
import Downloads from '../Downloads';

export default function StepResults() {
  const { jobStatus, setJobStatus, results, setResults, config, demoMode } = usePipelineStore();
  const [isLoading, setIsLoading] = useState(!results && !demoMode);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // In demo mode with results already set, skip polling
    if (demoMode && results) {
      setIsLoading(false);
      return;
    }

    if (!jobStatus) return;

    const pollInterval = setInterval(async () => {
      try {
        const statusResponse = await pipelineApi.getJobStatus(jobStatus.jobId);
        if (statusResponse.success && statusResponse.data) {
          setJobStatus(statusResponse.data);

          if (statusResponse.data.status === 'completed') {
            const resultsResponse = await pipelineApi.getResults(jobStatus.jobId);
            if (resultsResponse.success && resultsResponse.data) {
              setResults(resultsResponse.data);
            }
            clearInterval(pollInterval);
            setIsLoading(false);
          } else if (statusResponse.data.status === 'failed') {
            setError(statusResponse.data.errorMessage || 'Pipeline failed');
            clearInterval(pollInterval);
            setIsLoading(false);
          }
        }
      } catch (err) {
        console.error('Failed to poll job status:', err);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(pollInterval);
  }, [jobStatus, setJobStatus, setResults, demoMode, results]);

  if (!jobStatus) {
    return <div className="alert alert-error">No active job</div>;
  }

  if (isLoading && jobStatus.status === 'running') {
    return (
      <div>
        <h2>Analysis in Progress</h2>
        <p>Your genome imputation is being processed. This typically takes 6-9 hours for full genome analysis.</p>

        <Monitoring />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h2>Analysis Failed</h2>
        <div className="alert alert-error">
          <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>❌</span>
          <div>
            <strong>Error:</strong> {error}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0 }}>Job Details</h3>
          </div>
          <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
              <p className="text-muted">Job ID</p>
              <p style={{ margin: 0, fontWeight: 500, fontFamily: 'monospace' }}>{jobStatus.jobId}</p>
            </div>
            <p className="text-muted">Please contact support with your job ID for assistance.</p>
          </div>
        </div>
      </div>
    );
  }

  if (results) {
    return (
      <div>
        <h2>Analysis Complete! 🎉</h2>
        <p>Your genome imputation has finished successfully.</p>

        <div className="alert alert-success">
          <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>✓</span>
          <div>
            <strong>Analysis completed successfully for {results.sampleId}</strong>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)' }}>
          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Job Information</h3>
            </div>
            <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <p className="text-muted">Sample ID</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{results.sampleId}</p>
              </div>
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <p className="text-muted">Assembly</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{results.assembly}</p>
              </div>
              <div>
                <p className="text-muted">Reference Panel</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{results.referencePanel}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Performance Metrics</h3>
            </div>
            <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <p className="text-muted">Total Duration</p>
                <p style={{ margin: 0, fontWeight: 500 }}>
                  {Math.round(results.metrics.totalDuration / 3600)}h {Math.round((results.metrics.totalDuration % 3600) / 60)}m
                </p>
              </div>
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <p className="text-muted">Peak Memory</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{Math.round(results.metrics.peakMemory / 1024 / 1024)} GB</p>
              </div>
              <div>
                <p className="text-muted">CPU Utilization</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{Math.round(results.metrics.cpuUtilization)}%</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Quality Control</h3>
            </div>
            <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <p className="text-muted">Total Variants</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{results.qcReport.totalVariants.toLocaleString()}</p>
              </div>
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <p className="text-muted">DS Completeness</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{results.qcReport.dsCompleteness.toFixed(2)}%</p>
              </div>
              <div>
                <p className="text-muted">Mean DS</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{results.qcReport.meanDs.toFixed(3)}</p>
              </div>
            </div>
          </div>
        </div>

        {results.ancestryResults && (
          <div className="card mb-lg">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Ancestry Results</h3>
            </div>
            <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
              <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                <p className="text-muted">Primary Population</p>
                <p style={{ margin: 0, fontWeight: 500, fontSize: '1.25rem' }}>
                  {results.ancestryResults.primaryPopulation}
                </p>
                <p className="text-muted">Confidence: {(results.ancestryResults.confidence * 100).toFixed(1)}%</p>
              </div>
            </div>
          </div>
        )}

        {results.pgsResults && results.pgsResults.length > 0 && (
          <div className="card mb-lg">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Polygenic Scores</h3>
            </div>
            <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
              {results.pgsResults.map((pgs, idx) => (
                <div key={idx} style={{ marginBottom: 'var(--spacing-lg)', paddingBottom: 'var(--spacing-lg)', borderBottom: idx < results.pgsResults.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-md)' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: 500 }}>{pgs.trait}</p>
                      <p className="text-muted" style={{ margin: 0 }}>{pgs.pgsId}</p>
                    </div>
                  </div>
                  <div className="form-row">
                    <div>
                      <p className="text-muted">Score</p>
                      <p style={{ margin: 0, fontWeight: 500 }}>{pgs.score.toFixed(4)}</p>
                    </div>
                    <div>
                      <p className="text-muted">Percentile</p>
                      <p style={{ margin: 0, fontWeight: 500 }}>{pgs.percentile.toFixed(1)}th</p>
                    </div>
                    <div>
                      <p className="text-muted">Population Mean</p>
                      <p style={{ margin: 0, fontWeight: 500 }}>{pgs.populationMean.toFixed(4)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <Downloads results={results} />
      </div>
    );
  }

  return null;
}
