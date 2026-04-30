import { create } from 'zustand';
import type { PipelineConfig, JobStatus, PipelineResults } from '../types';

interface PipelineState {
  config: PipelineConfig;
  jobStatus: JobStatus | null;
  results: PipelineResults | null;
  currentStep: number;
  jobHistory: JobStatus[];
  demoMode: boolean;

  // Config actions
  updateConfig: (updates: Partial<PipelineConfig>) => void;
  resetConfig: () => void;
  loadDemoData: () => void;

  // Job actions
  setJobStatus: (status: JobStatus) => void;
  setResults: (results: PipelineResults) => void;
  addToJobHistory: (job: JobStatus) => void;
  clearJobStatus: () => void;

  // Navigation
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setDemoMode: (enabled: boolean) => void;
}

const defaultConfig: PipelineConfig = {
  sampleId: '',
  inputFile: null,
  inputFormat: 'vcf',
  assembly: 'GRCh37',
  chromosomes: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22'],
  referencePanel: 'auto',
  phasingEngine: 'auto',
  ancestry: 'auto',
  beagleWindow: 30000,
  beagleOverlap: 3000,
  beagleNe: 7500,
  beagleNthreads: 8,
  chunkSize: 20000000,
  chunkBuffer: 2000000,
  enableQc: true,
  minVariants: 400000,
  minDsCompleteness: 95,
  minMeanDs: 0.65,
  strictQc: true,
  enableCheckpointing: true,
  maxRetries: 3,
  enableDetailedLogging: true,
  enableAncestry: true,
  enableBenchmarking: false,
  benchmarkSeed: 42,
  enablePgs: false,
  pgsTraits: [],
  pgsAncestry: 'auto',
  selectedCatalogScores: [],
  pgsMinRsq: 0.01,
  pgsMinSampleSize: 10000,
  pgsMaxTraits: 100,
};

export const usePipelineStore = create<PipelineState>((set) => ({
  config: defaultConfig,
  jobStatus: null,
  results: null,
  currentStep: 0,
  jobHistory: [],
  demoMode: false,

  updateConfig: (updates) =>
    set((state) => ({
      config: { ...state.config, ...updates },
    })),

  resetConfig: () =>
    set({
      config: defaultConfig,
      jobStatus: null,
      results: null,
      currentStep: 0,
    }),

  loadDemoData: () =>
    set((state) => ({
      config: {
        ...state.config,
        sampleId: 'DEMO_SAMPLE_001',
        inputFormat: 'vcf',
        assembly: 'GRCh37',
        referencePanel: 'hrc',
        phasingEngine: 'eagle',
        ancestry: 'EUR',
        enablePgs: true,
        enableAncestry: true,
        enableBenchmarking: false,
        selectedCatalogScores: [
          { id: 'PGS000001', trait: 'Height', ancestry: 'EUR', variants: 3290, description: 'Adult height' },
          { id: 'PGS000002', trait: 'BMI', ancestry: 'EUR', variants: 2100, description: 'Body Mass Index' },
        ],
      },
    })),

  setJobStatus: (status) =>
    set({ jobStatus: status }),

  setResults: (results) =>
    set({ results }),

  addToJobHistory: (job) =>
    set((state) => ({
      jobHistory: [job, ...state.jobHistory],
    })),

  clearJobStatus: () =>
    set({ jobStatus: null }),

  setCurrentStep: (step) =>
    set({ currentStep: step }),

  nextStep: () =>
    set((state) => ({
      currentStep: Math.min(state.currentStep + 1, 4),
    })),

  prevStep: () =>
    set((state) => ({
      currentStep: Math.max(state.currentStep - 1, 0),
    })),

  setDemoMode: (enabled) =>
    set((state) => ({
      demoMode: enabled,
      ...(enabled ? { config: { ...state.config, sampleId: 'DEMO_SAMPLE_001' } } : {}),
    })),
}));
