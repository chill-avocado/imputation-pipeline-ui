import React from 'react';

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-lg)' }}>
      {steps.map((step, index) => (
        <React.Fragment key={index}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 'var(--spacing-sm)',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '0.875rem',
                backgroundColor: currentStep >= index ? 'var(--secondary)' : 'var(--border)',
                color: currentStep >= index ? 'white' : 'var(--text-secondary)',
                transition: 'all 0.3s ease',
              }}
            >
              {index + 1}
            </div>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 500,
                color: currentStep >= index ? 'var(--secondary)' : 'var(--text-secondary)',
                textAlign: 'center',
                maxWidth: '60px',
              }}
            >
              {step}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              style={{
                flex: 1,
                height: '2px',
                backgroundColor: currentStep > index ? 'var(--secondary)' : 'var(--border)',
                transition: 'all 0.3s ease',
                minWidth: '30px',
                marginBottom: '20px',
              }}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
