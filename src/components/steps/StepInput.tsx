import React, { useState } from 'react';
import { usePipelineStore } from '../../stores/pipelineStore';

export default function StepInput() {
  const { config, updateConfig } = usePipelineStore();
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      updateConfig({ inputFile: files[0] });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      updateConfig({ inputFile: e.target.files[0] });
    }
  };

  return (
    <div>
      <h2>Step 1: Upload Your Genotype Data</h2>
      <p>Start by uploading your genotype file in one of the supported formats.</p>

      <div className="card mb-lg">
        <div className="card-body">
          <div className="form-group">
            <label>Sample ID *</label>
            <input
              type="text"
              value={config.sampleId}
              onChange={(e) => updateConfig({ sampleId: e.target.value })}
              placeholder="e.g., SAMPLE_001"
            />
            <p className="text-muted">A unique identifier for your analysis</p>
          </div>

          <div className="form-group">
            <label>Input File Format *</label>
            <div className="form-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 'var(--spacing-lg)' }}>
              {(['vcf', 'plink', '23andme'] as const).map((format) => (
                <label key={format} style={{ cursor: 'pointer', marginBottom: 0 }}>
                  <input
                    type="radio"
                    name="inputFormat"
                    value={format}
                    checked={config.inputFormat === format}
                    onChange={(e) => updateConfig({ inputFormat: e.target.value as any })}
                    style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                  />
                  {format === 'vcf' && 'VCF (Variant Call Format)'}
                  {format === 'plink' && 'PLINK Binary (.bed/.bim/.fam)'}
                  {format === '23andme' && '23andMe Raw Data'}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Genotype Data File *</label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              style={{
                border: '2px dashed',
                borderColor: dragActive ? 'var(--secondary)' : 'var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--spacing-2xl)',
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: dragActive ? 'rgba(59, 130, 246, 0.05)' : 'var(--surface)',
                transition: 'all 0.2s ease',
              }}
            >
              <input
                type="file"
                id="fileInput"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
                accept={config.inputFormat === 'vcf' ? '.vcf,.vcf.gz' : '.txt,.bed,.bim,.fam'}
              />
              <label htmlFor="fileInput" style={{ cursor: 'pointer', display: 'block' }}>
                <div style={{ fontSize: '2rem', marginBottom: 'var(--spacing-md)' }}>📁</div>
                <p style={{ marginBottom: 'var(--spacing-sm)', fontWeight: 500 }}>
                  {config.inputFile ? config.inputFile.name : 'Drag and drop your file here'}
                </p>
                <p className="text-muted">or click to browse</p>
                {config.inputFile && (
                  <p className="text-muted" style={{ marginTop: 'var(--spacing-md)' }}>
                    Size: {(config.inputFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                )}
              </label>
            </div>
          </div>

          <div className="alert alert-info">
            <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>ℹ️</span>
            <div>
              <strong>Supported Formats:</strong>
              <ul style={{ marginTop: 'var(--spacing-sm)', marginLeft: 'var(--spacing-md)' }}>
                <li><strong>VCF:</strong> Compressed (.vcf.gz) with tabix index recommended</li>
                <li><strong>PLINK:</strong> Binary format with .bed, .bim, and .fam files</li>
                <li><strong>23andMe:</strong> Raw DNA test results in text format</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
