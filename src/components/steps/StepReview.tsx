import React, { useState } from 'react';
import { usePipelineStore } from '../../stores/pipelineStore';
import { pipelineApi } from '../../api/client';

export default function StepReview() {
  const { config, updateConfig, setJobStatus, nextStep } = usePipelineStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { demoMode } = usePipelineStore();

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      if (demoMode) {
        // In demo mode, immediately show demo results
        setJobStatus({
          jobId: 'demo-job-' + Date.now(),
          sampleId: config.sampleId,
          status: 'completed',
          progress: 100,
          currentStage: 'Complete',
          stages: [
            { name: 'Input Validation', status: 'completed', progress: 100 },
            { name: 'Phasing (Eagle)', status: 'completed', progress: 100, duration: 1200000 },
            { name: 'Imputation (Beagle)', status: 'completed', progress: 100, duration: 2400000 },
            { name: 'Quality Control', status: 'completed', progress: 100, duration: 300000 },
            { name: 'Ancestry Estimation', status: 'completed', progress: 100, duration: 120000 },
            { name: 'Results Archival', status: 'completed', progress: 100, duration: 30000 },
          ],
          startTime: new Date(Date.now() - 4050000),
        });

        setResults({
          jobId: 'demo-job-' + Date.now(),
          sampleId: config.sampleId,
          assembly: config.assembly,
          referencePanel: config.referencePanel,
          completionTime: new Date(),
          outputFiles: [
            { name: 'final_imputed.vcf.gz', path: 'gs://bucket/results/final_imputed.vcf.gz', size: 2147483648, format: 'VCF', description: 'Imputed genotypes in VCF format' },
            { name: 'final_imputed.vcf.gz.tbi', path: 'gs://bucket/results/final_imputed.vcf.gz.tbi', size: 104857600, format: 'Index', description: 'Tabix index for VCF' },
            { name: 'qc_report.json', path: 'gs://bucket/results/qc_report.json', size: 50000, format: 'JSON', description: 'Quality control metrics' },
            { name: 'ancestry_assignment.json', path: 'gs://bucket/results/ancestry_assignment.json', size: 10000, format: 'JSON', description: 'Population ancestry results' },
          ],
          qcReport: {
            totalVariants: 5234567,
            dsCompleteness: 97.3,
            meanDs: 0.78,
            rareVariantQuality: 0.82,
            gates: [
              { name: 'Variant Count', threshold: 400000, value: 5234567, passed: true, description: '>= 400,000 variants' },
              { name: 'DS Completeness', threshold: 95, value: 97.3, passed: true, description: '>= 95%' },
              { name: 'Mean DS', threshold: 0.65, value: 0.78, passed: true, description: '>= 0.65' },
              { name: 'Rare Variant Quality', threshold: 0.60, value: 0.82, passed: true, description: '>= 0.60' },
            ],
            passed: true,
          },
          ancestryResults: {
            primaryPopulation: 'EUR',
            confidence: 0.94,
            probabilities: {
              EUR: 0.94,
              AFR: 0.03,
              EAS: 0.02,
              SAS: 0.01,
            },
          },
          pgsResults: config.selectedCatalogScores.map((score, idx) => ({
            trait: score.trait,
            pgsId: score.id,
            score: 165.2 + idx * 2.5,
            percentile: 62 + idx * 5,
            populationMean: 160.0,
            populationStd: 8.5,
            interpretation: idx === 0 ? 'Above average height expected' : 'Slightly elevated BMI risk',
          })),
          metrics: {
            totalDuration: 4050,
            stageDurations: {
              'Input Validation': 45,
              'Phasing (Eagle)': 1200,
              'Imputation (Beagle)': 2400,
              'Quality Control': 300,
              'Ancestry Estimation': 120,
              'Results Archival': 30,
            },
            peakMemory: 16384,
            cpuUtilization: 87.5,
            diskUsed: 2356294656,
          },
        });
      } else {
        // Real submission to backend
        if (config.inputFile) {
          const uploadResponse = await pipelineApi.uploadFile(config.inputFile, config.sampleId);
          if (!uploadResponse.success) {
            throw new Error(uploadResponse.error || 'File upload failed');
          }
        }

        const response = await pipelineApi.submitPipeline(config);
        if (!response.success) {
          throw new Error(response.error || 'Pipeline submission failed');
        }

        if (response.data?.jobId) {
          setJobStatus({
            jobId: response.data.jobId,
            sampleId: config.sampleId,
            status: 'running',
            progress: 0,
            currentStage: 'Initializing',
            stages: [],
            startTime: new Date(),
          });
        }
      }
      nextStep();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Input Files',
      items: [
        { label: 'Sample ID', value: config.sampleId },
        { label: 'File Format', value: config.inputFormat.toUpperCase() },
        { label: 'File Name', value: config.inputFile?.name || 'N/A' },
      ],
    },
    {
      title: 'Genome Assembly',
      items: [
        { label: 'Assembly', value: config.assembly },
        { label: 'Reference Panel', value: config.referencePanel },
        { label: 'Phasing Engine', value: config.phasingEngine },
        { label: 'Ancestry', value: config.ancestry },
        { label: 'Chromosomes', value: `${config.chromosomes.length} selected` },
      ],
    },
    {
      title: 'Imputation Parameters',
      items: [
        { label: 'Beagle Window', value: `${config.beagleWindow} SNPs` },
        { label: 'Window Overlap', value: `${config.beagleOverlap} SNPs` },
        { label: 'Effective Population Size', value: config.beagleNe },
        { label: 'Threads', value: config.beagleNthreads },
      ],
    },
    {
      title: 'Quality Control',
      items: [
        { label: 'QC Enabled', value: config.enableQc ? 'Yes' : 'No' },
        { label: 'Min Variants', value: config.minVariants },
        { label: 'Min DS Completeness', value: `${config.minDsCompleteness}%` },
        { label: 'Min Mean DS', value: config.minMeanDs },
        { label: 'Strict QC', value: config.strictQc ? 'Enabled' : 'Standard' },
      ],
    },
    {
      title: 'Advanced Features',
      items: [
        { label: 'Checkpointing', value: config.enableCheckpointing ? 'Enabled' : 'Disabled' },
        { label: 'Ancestry Estimation', value: config.enableAncestry ? 'Enabled' : 'Disabled' },
        { label: 'Benchmarking', value: config.enableBenchmarking ? 'Enabled' : 'Disabled' },
        { label: 'Detailed Logging', value: config.enableDetailedLogging ? 'Enabled' : 'Disabled' },
        { label: 'Max Retries', value: config.maxRetries },
      ],
    },
  ];

  if (config.enablePgs && config.selectedCatalogScores.length > 0) {
    sections.push({
      title: 'Polygenic Scores',
      items: config.selectedCatalogScores.map((score) => ({
        label: score.trait,
        value: `${score.id} (${score.variants} variants)`,
      })),
    });
  }

  return (
    <div>
      <h2>Step 4: Review & Submit</h2>
      <p>Verify your configuration before submitting the analysis.</p>

      {error && (
        <div className="alert alert-error">
          <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>❌</span>
          <div>
            <strong>Error:</strong> {error}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)' }}>
        {sections.map((section, idx) => (
          <div key={idx} className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>{section.title}</h3>
            </div>
            <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
              {section.items.map((item, itemIdx) => (
                <div key={itemIdx} style={{ marginBottom: 'var(--spacing-md)' }}>
                  <p className="text-muted" style={{ marginBottom: '4px' }}>
                    {item.label}
                  </p>
                  <p style={{ margin: 0, fontWeight: 500 }}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="alert alert-info" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>⏱️</span>
        <div>
          <strong>Estimated Runtime:</strong> Full genome imputation typically takes 6-9 hours with parallel processing. You'll receive email updates on job progress.
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 'var(--spacing-lg)' }}>
          <div style={{ marginBottom: 'var(--spacing-lg)' }}>
            <label style={{ marginBottom: 'var(--spacing-md)' }}>
              <input
                type="checkbox"
                checked={config.enableCheckpointing}
                onChange={(e) => updateConfig({ enableCheckpointing: e.target.checked })}
                style={{ marginRight: 'var(--spacing-sm)', width: 'auto' }}
              />
              I understand the pipeline cannot be modified once submitted. Checkpointing is enabled, so I can resume if interrupted.
            </label>
          </div>

          <button
            className="btn-primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
            style={{ width: '100%' }}
          >
            {isSubmitting ? (
              <>
                <span className="spinner" style={{ marginRight: 'var(--spacing-sm)' }} />
                Submitting...
              </>
            ) : (
              '🚀 Submit Analysis'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
