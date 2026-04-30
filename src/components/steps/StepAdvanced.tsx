import React, { useState, useEffect } from 'react';
import { usePipelineStore } from '../../stores/pipelineStore';
import { pipelineApi } from '../../api/client';
import type { PgsScore } from '../../types';

export default function StepAdvanced() {
  const { config, updateConfig } = usePipelineStore();
  const [pgsTraits, setPgsTraits] = useState<PgsScore[]>([]);
  const [filteredTraits, setFilteredTraits] = useState<PgsScore[]>([]);
  const [pgsSearch, setPgsSearch] = useState('');
  const [expandedSections, setExpandedSections] = useState({
    beagle: false,
    qc: true,
    pgs: false,
    features: false,
  });

  useEffect(() => {
    const loadPgsTraits = async () => {
      try {
        const response = await pipelineApi.filterPgsTraits(config.ancestry === 'auto' ? 'EUR' : config.ancestry);
        if (response.data) {
          setPgsTraits(response.data);
          setFilteredTraits(response.data);
        }
      } catch (error) {
        console.error('Failed to load PGS traits:', error);
      }
    };
    loadPgsTraits();
  }, [config.ancestry]);

  useEffect(() => {
    if (pgsSearch) {
      setFilteredTraits(
        pgsTraits.filter(
          (trait) =>
            trait.trait.toLowerCase().includes(pgsSearch.toLowerCase()) ||
            trait.id.toLowerCase().includes(pgsSearch.toLowerCase())
        )
      );
    } else {
      setFilteredTraits(pgsTraits);
    }
  }, [pgsSearch, pgsTraits]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const toggleTrait = (trait: PgsScore) => {
    const isSelected = config.selectedCatalogScores.some((s) => s.id === trait.id);
    if (isSelected) {
      updateConfig({
        selectedCatalogScores: config.selectedCatalogScores.filter((s) => s.id !== trait.id),
      });
    } else {
      updateConfig({
        selectedCatalogScores: [...config.selectedCatalogScores, trait],
      });
    }
  };

  return (
    <div>
      <h2>Step 3: Advanced Settings</h2>
      <p>Fine-tune imputation parameters, quality control, and enable PGS analysis.</p>

      {/* Beagle Parameters */}
      <div className="card mb-lg">
        <div
          className="card-header"
          onClick={() => toggleSection('beagle')}
          style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <h3 style={{ margin: 0 }}>Beagle Imputation Parameters</h3>
          <span>{expandedSections.beagle ? '▼' : '▶'}</span>
        </div>
        {expandedSections.beagle && (
          <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
            <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
              <p style={{ margin: 0, fontWeight: 500, marginBottom: '4px' }}>⚙️ Beagle Imputation Engine</p>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>These parameters control how Beagle performs imputation. Default values (window=30000, ne=7500) are optimized for HRC reference panel. Increase window size for larger/diverse populations, decrease for focused analyses.</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Window Size</label>
                <input
                  type="number"
                  value={config.beagleWindow}
                  onChange={(e) => updateConfig({ beagleWindow: Number(e.target.value) })}
                  min="1000"
                  max="100000"
                />
                <p className="text-muted">✓ SNPs per window (default: 30000). Larger = more context but slower. Smaller = faster but less accuracy.</p>
              </div>
              <div className="form-group">
                <label>Window Overlap</label>
                <input
                  type="number"
                  value={config.beagleOverlap}
                  onChange={(e) => updateConfig({ beagleOverlap: Number(e.target.value) })}
                  min="100"
                  max="10000"
                />
                <p className="text-muted">✓ SNP overlap between windows (default: 3000). Prevents boundary artifacts. ~10% of window size typical.</p>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Effective Population Size (Ne)</label>
                <input
                  type="number"
                  value={config.beagleNe}
                  onChange={(e) => updateConfig({ beagleNe: Number(e.target.value) })}
                  min="1000"
                  max="50000"
                />
                <p className="text-muted">✓ Effective population size (default: 7500). Higher for older/larger populations. Lower for founder populations.</p>
              </div>
              <div className="form-group">
                <label>Threads</label>
                <input
                  type="number"
                  value={config.beagleNthreads}
                  onChange={(e) => updateConfig({ beagleNthreads: Number(e.target.value) })}
                  min="1"
                  max="32"
                />
                <p className="text-muted">✓ CPU threads (default: 8). More threads = faster, but need available cores. Match your compute node.</p>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Chunk Size</label>
                <input
                  type="number"
                  value={config.chunkSize}
                  onChange={(e) => updateConfig({ chunkSize: Number(e.target.value) })}
                  min="1000000"
                  max="100000000"
                  step="1000000"
                />
                <p className="text-muted">✓ Variants per chunk (default: 20M). Splits large files for memory efficiency. Larger = faster but needs more RAM.</p>
              </div>
              <div className="form-group">
                <label>Chunk Buffer</label>
                <input
                  type="number"
                  value={config.chunkBuffer}
                  onChange={(e) => updateConfig({ chunkBuffer: Number(e.target.value) })}
                  min="100000"
                  max="5000000"
                  step="100000"
                />
                <p className="text-muted">✓ Overlap between chunks (default: 2M). Prevents boundary artifacts between chunks. ~10% of chunk size.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quality Control */}
      <div className="card mb-lg">
        <div
          className="card-header"
          onClick={() => toggleSection('qc')}
          style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <h3 style={{ margin: 0 }}>Quality Control Settings</h3>
          <span>{expandedSections.qc ? '▼' : '▶'}</span>
        </div>
        {expandedSections.qc && (
          <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
            <div className="form-group">
              <label style={{ marginBottom: 'var(--spacing-md)' }}>
                <input
                  type="checkbox"
                  checked={config.enableQc}
                  onChange={(e) => updateConfig({ enableQc: e.target.checked })}
                  style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                />
                Enable Quality Control
              </label>
              <p className="text-muted">✓ <strong>Recommended: Always ON.</strong> Validates imputation quality across 4 gates. Prevents low-quality results from passing.</p>
            </div>

            {config.enableQc && (
              <>
                <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
                  <p style={{ margin: '0 0 var(--spacing-sm) 0', fontWeight: 500 }}>📊 QC Validation Gates</p>
                  <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>All 4 gates must pass. Gates ensure: (1) Enough input variants, (2) Complete imputations, (3) High confidence, (4) Rare variant quality.</p>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Minimum Variants</label>
                    <input
                      type="number"
                      value={config.minVariants}
                      onChange={(e) => updateConfig({ minVariants: Number(e.target.value) })}
                      min="10000"
                      max="10000000"
                      step="10000"
                    />
                    <p className="text-muted">✓ Gate 1: Minimum input variants (default: 400K). Lower = more lenient, allows sparse genotyping arrays. Higher = requires dense genotyping.</p>
                  </div>
                  <div className="form-group">
                    <label>Min DS Completeness (%)</label>
                    <input
                      type="number"
                      value={config.minDsCompleteness}
                      onChange={(e) => updateConfig({ minDsCompleteness: Number(e.target.value) })}
                      min="0"
                      max="100"
                      step="1"
                    />
                    <p className="text-muted">✓ Gate 2: Dosage completeness (default: 95%). How many variants were successfully imputed. Higher = stricter quality control.</p>
                  </div>
                </div>

                <div className="form-group">
                  <label>Minimum Mean DS</label>
                  <input
                    type="number"
                    value={config.minMeanDs}
                    onChange={(e) => updateConfig({ minMeanDs: Number(e.target.value) })}
                    min="0"
                    max="1"
                    step="0.01"
                  />
                  <p className="text-muted">✓ Gate 3: Mean dosage confidence (default: 0.65). Average imputation quality across variants. 0.65 = moderate, 0.80+ = high confidence.</p>
                </div>

                <div className="form-group">
                  <label style={{ marginBottom: 'var(--spacing-md)' }}>
                    <input
                      type="checkbox"
                      checked={config.strictQc}
                      onChange={(e) => updateConfig({ strictQc: e.target.checked })}
                      style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                    />
                    Strict QC Gates
                  </label>
                  <p className="text-muted">✓ When enabled: Gate 4 added - filters rare variant quality. For publication-quality work. When disabled: Uses lenient defaults.</p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Polygenic Scores */}
      <div className="card mb-lg">
        <div
          className="card-header"
          onClick={() => toggleSection('pgs')}
          style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <h3 style={{ margin: 0 }}>Polygenic Score (PGS) Analysis</h3>
          <span>{expandedSections.pgs ? '▼' : '▶'}</span>
        </div>
        {expandedSections.pgs && (
          <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
            <div className="form-group">
              <label style={{ marginBottom: 'var(--spacing-md)' }}>
                <input
                  type="checkbox"
                  checked={config.enablePgs}
                  onChange={(e) => updateConfig({ enablePgs: e.target.checked })}
                  style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                />
                Enable PGS Calculation
              </label>
              <p className="text-muted">Calculate polygenic risk scores from PGS Catalog for selected traits</p>
            </div>

            {config.enablePgs && (
              <>
                <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
                  <p style={{ margin: 0, fontWeight: 500, marginBottom: 'var(--spacing-sm)' }}>💡 PGS Quality Filters</p>
                  <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>Refine available traits by quality metrics to focus on high-confidence scores</p>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Minimum R² (variance explained)</label>
                    <input
                      type="number"
                      value={config.pgsMinRsq}
                      onChange={(e) => updateConfig({ pgsMinRsq: Math.max(0, Math.min(1, Number(e.target.value))) })}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                    <p className="text-muted">Filter: Show only PGS explaining ≥{(config.pgsMinRsq * 100).toFixed(1)}% variance. Higher = more predictive.</p>
                  </div>
                  <div className="form-group">
                    <label>Minimum Sample Size</label>
                    <input
                      type="number"
                      value={config.pgsMinSampleSize}
                      onChange={(e) => updateConfig({ pgsMinSampleSize: Number(e.target.value) })}
                      min="1000"
                      max="1000000"
                      step="1000"
                    />
                    <p className="text-muted">Filter: Only scores from studies with ≥{config.pgsMinSampleSize.toLocaleString()} participants. Larger studies = more robust.</p>
                  </div>
                </div>

                <div className="form-group">
                  <label>Search PGS Catalog Traits</label>
                  <input
                    type="text"
                    placeholder="Search by trait name or PGS ID (e.g., Height, PGS000001)"
                    value={pgsSearch}
                    onChange={(e) => setPgsSearch(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      const toAdd = filteredTraits.filter((t) => !config.selectedCatalogScores.some((s) => s.id === t.id));
                      updateConfig({ selectedCatalogScores: [...config.selectedCatalogScores, ...toAdd] });
                    }}
                    style={{ flex: 1, fontSize: '0.875rem' }}
                  >
                    ✓ Select All ({filteredTraits.length})
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => updateConfig({ selectedCatalogScores: [] })}
                    style={{ flex: 1, fontSize: '0.875rem' }}
                  >
                    ✕ Clear All
                  </button>
                </div>

                <div style={{ maxHeight: '400px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)' }}>
                  {filteredTraits.length === 0 ? (
                    <p className="text-muted" style={{ textAlign: 'center' }}>No traits found matching filters</p>
                  ) : (
                    filteredTraits.map((trait) => (
                      <label key={trait.id} style={{ cursor: 'pointer', display: 'block', marginBottom: 'var(--spacing-md)', marginRight: 0, paddingBottom: 'var(--spacing-md)', borderBottom: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--spacing-sm)' }}>
                          <input
                            type="checkbox"
                            checked={config.selectedCatalogScores.some((s) => s.id === trait.id)}
                            onChange={() => toggleTrait(trait)}
                            style={{ marginRight: 'var(--spacing-sm)', width: 'auto', marginTop: '2px', flexShrink: 0 }}
                          />
                          <div style={{ flex: 1 }}>
                            <strong>{trait.trait}</strong> <span className="text-muted">({trait.id})</span>
                            <p className="text-muted" style={{ margin: 'var(--spacing-sm) 0 0 0', fontSize: '0.875rem' }}>
                              {trait.variants} variants {trait.rsq && `• R² = ${(trait.rsq * 100).toFixed(2)}%`} {trait.sampleSize && `• N = ${trait.sampleSize.toLocaleString()}`}
                            </p>
                            {trait.description && (
                              <p className="text-muted" style={{ margin: 'var(--spacing-xs) 0 0 0', fontSize: '0.813rem', fontStyle: 'italic' }}>
                                {trait.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </label>
                    ))
                  )}
                </div>

                <p className="text-muted" style={{ marginTop: 'var(--spacing-md)' }}>
                  <strong>{config.selectedCatalogScores.length}</strong> trait(s) selected {filteredTraits.length > 0 && `of ${filteredTraits.length} available`}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Advanced Features */}
      <div className="card mb-lg">
        <div
          className="card-header"
          onClick={() => toggleSection('features')}
          style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <h3 style={{ margin: 0 }}>Advanced Features</h3>
          <span>{expandedSections.features ? '▼' : '▶'}</span>
        </div>
        {expandedSections.features && (
          <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
            <div style={{ backgroundColor: 'rgba(6, 182, 212, 0.05)', border: '1px solid rgba(6, 182, 212, 0.2)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
              <p style={{ margin: '0 0 var(--spacing-sm) 0', fontWeight: 500 }}>🚀 Advanced Features</p>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>Fine-tuning options for reliability, debugging, and validation. Default settings are recommended for most users.</p>
            </div>

            <div className="form-group">
              <label style={{ marginBottom: 'var(--spacing-md)' }}>
                <input
                  type="checkbox"
                  checked={config.enableCheckpointing}
                  onChange={(e) => updateConfig({ enableCheckpointing: e.target.checked })}
                  style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                />
                Enable Checkpointing
              </label>
              <p className="text-muted">✓ <strong>Recommended: Always ON.</strong> Saves progress at each stage. If job fails, resume without recomputing completed stages. Critical for long jobs.</p>
            </div>

            <div className="form-group">
              <label style={{ marginBottom: 'var(--spacing-md)' }}>
                <input
                  type="checkbox"
                  checked={config.enableDetailedLogging}
                  onChange={(e) => updateConfig({ enableDetailedLogging: e.target.checked })}
                  style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                />
                Enable Detailed Logging
              </label>
              <p className="text-muted">✓ Generates verbose logs (5 types: main, metrics, errors, events, summary). Enable for debugging issues or understanding pipeline behavior. Increases disk usage.</p>
            </div>

            <div className="form-group">
              <label style={{ marginBottom: 'var(--spacing-md)' }}>
                <input
                  type="checkbox"
                  checked={config.enableAncestry}
                  onChange={(e) => updateConfig({ enableAncestry: e.target.checked })}
                  style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                />
                Enable Ancestry Estimation
              </label>
              <p className="text-muted">✓ <strong>Recommended for PGS.</strong> PCA-based population inference against 1000G Phase3. Needed to match PGS to your ancestry. Provides 14-population assignment.</p>
            </div>

            <div className="form-group">
              <label style={{ marginBottom: 'var(--spacing-md)' }}>
                <input
                  type="checkbox"
                  checked={config.enableBenchmarking}
                  onChange={(e) => updateConfig({ enableBenchmarking: e.target.checked })}
                  style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
                />
                Enable Benchmarking
              </label>
              <p className="text-muted">✓ For validation studies: withholds random variants, imputes them, measures accuracy. Adds 10-15% runtime. Only needed for methods papers or validation.</p>
            </div>

            <div className="form-group">
              <label>Max Retry Attempts</label>
              <input
                type="number"
                value={config.maxRetries}
                onChange={(e) => updateConfig({ maxRetries: Number(e.target.value) })}
                min="1"
                max="10"
              />
              <p className="text-muted">✓ How many times to retry failed stages (default: 3). With exponential backoff. Handles transient failures like temporary compute issues.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
