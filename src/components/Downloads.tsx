import React, { useState } from 'react';
import type { OutputFile, PipelineResults } from '../types';

interface DownloadsProps {
  results: PipelineResults;
}

export default function Downloads({ results }: DownloadsProps) {
  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});
  const [downloading, setDownloading] = useState<Record<string, boolean>>({});

  const handleDownload = async (file: OutputFile) => {
    setDownloading((prev) => ({ ...prev, [file.name]: true }));

    try {
      // Simulate download with progress
      for (let i = 0; i <= 100; i += 10) {
        setDownloadProgress((prev) => ({ ...prev, [file.name]: i }));
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      // In a real app, you would fetch from the actual file path
      // For now, we'll just create a mock download link
      const mockData = `Mock data for ${file.name}\nThis would contain the actual file content from: ${file.path}`;
      const blob = new Blob([mockData], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloadProgress((prev) => ({ ...prev, [file.name]: 100 }));
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setTimeout(() => {
        setDownloading((prev) => ({ ...prev, [file.name]: false }));
        setDownloadProgress((prev) => ({ ...prev, [file.name]: 0 }));
      }, 1000);
    }
  };

  const getTotalSize = () => {
    const bytes = results.outputFiles.reduce((sum, f) => sum + f.size, 0);
    return (bytes / 1024 / 1024 / 1024).toFixed(2);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
          📥 Download Results
        </h3>
      </div>
      <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
          <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <p className="text-muted" style={{ marginBottom: '4px' }}>Total Files</p>
            <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>{results.outputFiles.length}</p>
          </div>
          <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <p className="text-muted" style={{ marginBottom: '4px' }}>Total Size</p>
            <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>{getTotalSize()} GB</p>
          </div>
          <div style={{ padding: 'var(--spacing-md)', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <p className="text-muted" style={{ marginBottom: '4px' }}>Storage Location</p>
            <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600, wordBreak: 'break-all' }}>GCP Storage</p>
          </div>
        </div>

        <div style={{ marginBottom: 'var(--spacing-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
            <h4 style={{ margin: 0 }}>Result Files</h4>
            <button
              className="btn-primary"
              onClick={() => {
                results.outputFiles.forEach((f) => handleDownload(f));
              }}
              style={{ fontSize: '0.875rem', padding: '6px 12px' }}
            >
              📦 Download All
            </button>
          </div>

          <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
            {results.outputFiles.map((file, idx) => (
              <div
                key={idx}
                style={{
                  padding: 'var(--spacing-md)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: downloading[file.name] ? 'rgba(59, 130, 246, 0.02)' : 'white',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--spacing-md)' }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                      {file.format === 'VCF' && '🧬'}
                      {file.format === 'Index' && '📇'}
                      {file.format === 'JSON' && '📊'}
                      {file.format === 'HTML' && '📄'}
                      {file.name}
                    </p>
                    <p className="text-muted" style={{ margin: '4px 0 0 0', fontSize: '0.875rem' }}>
                      {file.description} • {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    <p className="text-muted" style={{ margin: '4px 0 0 0', fontSize: '0.75rem', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                      {file.path}
                    </p>
                  </div>
                  <span className="badge badge-info" style={{ marginLeft: 'var(--spacing-md)', flexShrink: 0 }}>
                    {file.format}
                  </span>
                </div>

                {downloading[file.name] && (
                  <div style={{ marginBottom: 'var(--spacing-md)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>Downloading...</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--secondary)' }}>
                        {downloadProgress[file.name] || 0}%
                      </span>
                    </div>
                    <div className="progress" style={{ marginBottom: 0 }}>
                      <div className="progress-bar" style={{ width: `${downloadProgress[file.name] || 0}%` }} />
                    </div>
                  </div>
                )}

                <button
                  className={downloading[file.name] ? 'btn-outline' : 'btn-primary'}
                  onClick={() => handleDownload(file)}
                  disabled={downloading[file.name]}
                  style={{ width: '100%', fontSize: '0.875rem' }}
                >
                  {downloading[file.name] ? (
                    <>
                      <span className="spinner" style={{ marginRight: '6px' }} />
                      Downloading...
                    </>
                  ) : (
                    <>
                      ⬇️ Download
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: 'rgba(6, 182, 212, 0.05)', border: '1px solid rgba(6, 182, 212, 0.2)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)' }}>
          <p style={{ margin: 0, fontWeight: 500, marginBottom: '4px' }}>📌 File Descriptions</p>
          <ul style={{ margin: 'var(--spacing-sm) 0 0 0', paddingLeft: 'var(--spacing-lg)', fontSize: '0.875rem' }}>
            <li><strong>VCF File:</strong> Imputed genotypes in Variant Call Format (compressed)</li>
            <li><strong>Index:</strong> Tabix index for fast random access to VCF</li>
            <li><strong>QC Report:</strong> Quality control metrics and validation results</li>
            <li><strong>Ancestry:</strong> Population assignment and PCA coordinates</li>
            <li><strong>PGS:</strong> Polygenic score calculations and interpretations</li>
          </ul>
        </div>

        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-md)' }}>
          <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>
            ℹ️ <strong>Note:</strong> Files are stored in Google Cloud Storage and remain available for 30 days. For long-term storage, download them to your local system or configure persistent storage.
          </p>
        </div>
      </div>
    </div>
  );
}
