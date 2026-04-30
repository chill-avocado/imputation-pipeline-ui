import React from 'react';
import { usePipelineStore } from '../stores/pipelineStore';

interface NavigationProps {
  steps: string[];
  currentStep: number;
}

export default function Navigation({ steps, currentStep }: NavigationProps) {
  const { nextStep, prevStep, config, jobStatus, demoMode } = usePipelineStore();

  const canProceed = demoMode
    ? true // In demo mode, always allow progression
    : currentStep === 0
    ? config.sampleId && config.inputFile
    : currentStep === 1
    ? config.assembly && config.referencePanel
    : currentStep === 3
    ? !jobStatus
    : true;

  const isLastStep = currentStep === steps.length - 1;

  return (
    <footer
      style={{
        padding: 'var(--spacing-xl)',
        borderTop: '1px solid var(--border)',
        backgroundColor: 'var(--background)',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          gap: 'var(--spacing-md)',
          justifyContent: currentStep === steps.length - 1 ? 'flex-start' : 'space-between',
        }}
      >
        {currentStep > 0 && (
          <button className="btn-outline" onClick={prevStep}>
            ← Previous
          </button>
        )}

        {!isLastStep && (
          <button className="btn-primary" onClick={nextStep} disabled={!canProceed}>
            Next →
          </button>
        )}

        {isLastStep && (
          <button
            className="btn-primary"
            onClick={() => window.location.href = '/'}
            style={{ marginLeft: 'auto' }}
          >
            ← Back to Dashboard
          </button>
        )}
      </div>
    </footer>
  );
}
