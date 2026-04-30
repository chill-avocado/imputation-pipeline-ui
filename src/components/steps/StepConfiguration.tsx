import React, { useState } from 'react';
import { usePipelineStore } from '../../stores/pipelineStore';

export default function StepConfiguration() {
  const { config, updateConfig } = usePipelineStore();
  const [showChromosomeSelect, setShowChromosomeSelect] = useState(false);

  const chromosomeOptions = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', 'X', 'Y'];

  const referenceOptions = {
    GRCh37: [
      { value: 'auto', label: 'Auto-select (HRC)' },
      { value: 'hrc', label: 'HRC r1.1 - 39.2M variants, EUR-focused' },
      { value: '1000g', label: '1000G Phase3 - 83.6M variants, diverse' },
    ],
    GRCh38: [
      { value: 'auto', label: 'Auto-select (1000G HighCov)' },
      { value: '1000g', label: '1000G HighCov - 84.4M variants' },
    ],
  };

  return (
    <div>
      <h2>Step 2: Configure Imputation Settings</h2>
      <p>Select your reference genome, array build, and filtering options.</p>

      <div className="card mb-lg">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Genome Assembly</h3>
        </div>
        <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
          <div className="form-row" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            {(['GRCh37', 'GRCh38'] as const).map((assembly) => (
              <div key={assembly}>
                <label style={{ cursor: 'pointer', marginBottom: 'var(--spacing-sm)', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="radio"
                    name="assembly"
                    value={assembly}
                    checked={config.assembly === assembly}
                    onChange={(e) => updateConfig({ assembly: e.target.value as any })}
                    style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                  />
                  <strong>{assembly === 'GRCh37' ? 'GRCh37 (hg19)' : 'GRCh38 (hg38)'}</strong>
                </label>
                <p className="text-muted" style={{ margin: '0 0 0 1.5rem', fontSize: '0.875rem' }}>
                  {assembly === 'GRCh37'
                    ? '✓ Recommended for compatibility with existing reference panels (HRC, 1000G). Best if your data was originally aligned to hg19.'
                    : '✓ Newer build with improved reference quality. Use if data is from recent studies or you need the latest genome annotation.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card mb-lg">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Reference Panel</h3>
        </div>
        <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
          <div className="form-group">
            <label>Select Reference Panel *</label>
            <select
              value={config.referencePanel}
              onChange={(e) => updateConfig({ referencePanel: e.target.value as any })}
            >
              {(referenceOptions[config.assembly] || []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
            {config.referencePanel === 'auto' && (
              <div>
                <p style={{ margin: '0 0 var(--spacing-sm) 0', fontWeight: 500 }}>Auto-select</p>
                <p className="text-muted" style={{ margin: 0 }}>✓ <strong>Recommended for most users.</strong> Automatically selects the best panel for your assembly. HRC for GRCh37 (best for rare variants), 1000G HighCov for GRCh38.</p>
              </div>
            )}
            {config.referencePanel === 'hrc' && (
              <div>
                <p style={{ margin: '0 0 var(--spacing-sm) 0', fontWeight: 500 }}>HRC r1.1</p>
                <p className="text-muted" style={{ margin: 0 }}>✓ <strong>Best for European ancestry.</strong> Rich in rare variants (MAF ≥ 0.01%). Highest accuracy for rare variant imputation. 32,488 haplotypes.</p>
              </div>
            )}
            {config.referencePanel === '1000g' && (
              <div>
                <p style={{ margin: '0 0 var(--spacing-sm) 0', fontWeight: 500 }}>1000G Phase3 / HighCov</p>
                <p className="text-muted" style={{ margin: 0 }}>✓ <strong>Best for diverse populations.</strong> Includes multiple ancestries (EUR, AFR, EAS, SAS). Good for global studies but slightly lower rare variant accuracy than HRC.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card mb-lg">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Analysis Parameters</h3>
        </div>
        <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
          <div className="form-group">
            <label>Phasing Engine</label>
            <select
              value={config.phasingEngine}
              onChange={(e) => updateConfig({ phasingEngine: e.target.value as any })}
            >
              <option value="auto">Auto-select</option>
              <option value="eagle">Eagle</option>
              <option value="shapeit5">SHAPEIT5</option>
            </select>
            <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', marginTop: 'var(--spacing-sm)' }}>
              {config.phasingEngine === 'auto' && (
                <p className="text-muted" style={{ margin: 0 }}>✓ <strong>Recommended.</strong> Uses Eagle (faster, high accuracy for most datasets).</p>
              )}
              {config.phasingEngine === 'eagle' && (
                <p className="text-muted" style={{ margin: 0 }}>✓ <strong>Most users should choose this.</strong> Fast (10-30 min), high accuracy with genetic maps. Best for common variants.</p>
              )}
              {config.phasingEngine === 'shapeit5' && (
                <p className="text-muted" style={{ margin: 0 }}>✓ <strong>For challenging datasets.</strong> Slower but handles complex LD structures better. Use if Eagle fails.</p>
              )}
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 'var(--spacing-lg)' }}>
            <label>Ancestry Estimation</label>
            <select
              value={config.ancestry}
              onChange={(e) => updateConfig({ ancestry: e.target.value as any })}
            >
              <option value="auto">Auto-detect from data</option>
              <option value="EUR">European (EUR)</option>
              <option value="AFR">African (AFR)</option>
              <option value="EAS">East Asian (EAS)</option>
              <option value="SAS">South Asian (SAS)</option>
            </select>
            <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', marginTop: 'var(--spacing-sm)' }}>
              {config.ancestry === 'auto' && (
                <p className="text-muted" style={{ margin: 0 }}>✓ <strong>Recommended.</strong> PCA projection infers ancestry from your data. Optimizes QC thresholds and PGS selection.</p>
              )}
              {config.ancestry !== 'auto' && (
                <p className="text-muted" style={{ margin: 0 }}>✓ <strong>Preset ancestry.</strong> Skips inference if you know your population. Sets PGS recommendations accordingly.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card mb-lg">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Chromosomes</h3>
        </div>
        <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
          <div className="form-group">
            <label style={{ marginBottom: 'var(--spacing-md)' }}>
              <input
                type="checkbox"
                checked={config.chromosomes.length === chromosomeOptions.length}
                onChange={(e) => {
                  if (e.target.checked) {
                    updateConfig({ chromosomes: chromosomeOptions });
                  } else {
                    updateConfig({ chromosomes: [] });
                  }
                }}
                style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
              />
              Select All Chromosomes
            </label>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
              gap: 'var(--spacing-sm)',
            }}
          >
            {chromosomeOptions.map((chr) => (
              <label key={chr} style={{ cursor: 'pointer', marginBottom: 0 }}>
                <input
                  type="checkbox"
                  checked={config.chromosomes.includes(chr)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      updateConfig({ chromosomes: [...config.chromosomes, chr] });
                    } else {
                      updateConfig({
                        chromosomes: config.chromosomes.filter((c) => c !== chr),
                      });
                    }
                  }}
                  style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                />
                Chr {chr}
              </label>
            ))}
          </div>

          <p className="text-muted" style={{ marginTop: 'var(--spacing-md)' }}>
            {config.chromosomes.length} chromosome(s) selected
          </p>
        </div>
      </div>

      <div className="alert alert-info">
        <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>ℹ️</span>
        <div>
          <strong>Estimation:</strong> Full genome imputation typically takes 6-9 hours with parallel processing. Single chromosome analysis can run in ~50 minutes.
        </div>
      </div>
    </div>
  );
}
