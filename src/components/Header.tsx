import React from 'react';
import { usePipelineStore } from '../stores/pipelineStore';

export default function Header() {
  const { resetConfig, demoMode, setDemoMode, loadDemoData } = usePipelineStore();

  const handleDemoToggle = () => {
    if (!demoMode) {
      loadDemoData();
    }
    setDemoMode(!demoMode);
  };

  return (
    <header style={{
      background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
      color: 'white',
      padding: 'var(--spacing-xl)',
      boxShadow: 'var(--shadow-md)',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--spacing-lg)' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.75rem' }}>🧬 Genome Imputation Pipeline</h1>
            <p style={{ margin: 'var(--spacing-sm) 0 0 0', opacity: 0.9 }}>
              Upload your genotype data, customize imputation and PGS analysis
            </p>
            {demoMode && <span style={{ fontSize: '0.875rem', backgroundColor: 'rgba(255,255,255,0.2)', padding: '4px 8px', borderRadius: '4px', marginTop: '8px', display: 'inline-block' }}>🎬 Demo Mode</span>}
          </div>
          <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
            <button
              className="btn-outline"
              onClick={handleDemoToggle}
              style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
            >
              {demoMode ? '🎬 Exit Demo' : '🎬 Demo Mode'}
            </button>
            <button
              className="btn-outline"
              onClick={() => resetConfig()}
              style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
            >
              ↻ New Analysis
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
