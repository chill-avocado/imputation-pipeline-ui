import React from 'react';
import { usePipelineStore } from '../stores/pipelineStore';
import StepInput from './steps/StepInput';
import StepConfiguration from './steps/StepConfiguration';
import StepAdvanced from './steps/StepAdvanced';
import StepReview from './steps/StepReview';
import StepResults from './steps/StepResults';
import Header from './Header';
import Navigation from './Navigation';
import StepIndicator from './StepIndicator';
import '../styles/index.css';

const steps = ['Input', 'Configuration', 'Advanced', 'Review', 'Results'];

export default function App() {
  const { currentStep } = usePipelineStore();

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <StepInput />;
      case 1:
        return <StepConfiguration />;
      case 2:
        return <StepAdvanced />;
      case 3:
        return <StepReview />;
      case 4:
        return <StepResults />;
      default:
        return <StepInput />;
    }
  };

  return (
    <div className="flex flex-col" style={{ minHeight: '100vh' }}>
      <Header />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: 'var(--spacing-xl)', backgroundColor: 'var(--background)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <StepIndicator steps={steps} currentStep={currentStep} />
          </div>
        </div>
        <main style={{ flex: 1, padding: 'var(--spacing-xl)', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
          {renderStep()}
        </main>
      </div>
      <Navigation steps={steps} currentStep={currentStep} />
    </div>
  );
}
