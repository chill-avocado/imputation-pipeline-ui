export interface PipelineConfig {
  // Input
  sampleId: string;
  inputFile: File | null;
  inputFormat: 'vcf' | 'plink' | '23andme';

  // Basic Settings
  assembly: 'GRCh37' | 'GRCh38';
  chromosomes: string[];

  // Reference & Phasing
  referencePanel: 'auto' | 'hrc' | '1000g' | 'msav';
  phasingEngine: 'auto' | 'eagle' | 'shapeit5';
  ancestry: 'EUR' | 'AFR' | 'EAS' | 'SAS' | 'auto';

  // Imputation Parameters
  beagleWindow: number;
  beagleOverlap: number;
  beagleNe: number;
  beagleNthreads: number;
  chunkSize: number;
  chunkBuffer: number;

  // QC Settings
  enableQc: boolean;
  minVariants: number;
  minDsCompleteness: number;
  minMeanDs: number;
  strictQc: boolean;

  // Advanced Features
  enableCheckpointing: boolean;
  maxRetries: number;
  enableDetailedLogging: boolean;
  enableAncestry: boolean;
  enableBenchmarking: boolean;
  benchmarkSeed: number;

  // PGS Settings
  enablePgs: boolean;
  pgsTraits: string[];
  pgsAncestry: 'auto' | 'EUR' | 'AFR' | 'EAS' | 'SAS';
  selectedCatalogScores: PgsScore[];
  pgsMinRsq: number;
  pgsMinSampleSize: number;
  pgsMaxTraits: number;
}

export interface PgsScore {
  id: string;
  trait: string;
  ancestry: string;
  variants: number;
  pmid?: string;
  description?: string;
  rsq?: number;
  effectSize?: number;
  sampleSize?: number;
  publication?: string;
}

export interface JobStatus {
  jobId: string;
  sampleId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  currentStage: string;
  stages: StageProgress[];
  startTime: Date;
  endTime?: Date;
  errorMessage?: string;
}

export interface StageProgress {
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  errorMessage?: string;
}

export interface PipelineResults {
  jobId: string;
  sampleId: string;
  assembly: string;
  referencePanel: string;
  completionTime: Date;
  outputFiles: OutputFile[];
  qcReport: QcReport;
  ancestryResults?: AncestryResults;
  pgsResults?: PgsResults;
  metrics: PipelineMetrics;
}

export interface OutputFile {
  name: string;
  path: string;
  size: number;
  format: string;
  description: string;
}

export interface QcReport {
  totalVariants: number;
  dsCompleteness: number;
  meanDs: number;
  rareVariantQuality: number;
  gates: QcGate[];
  passed: boolean;
}

export interface QcGate {
  name: string;
  threshold: number;
  value: number;
  passed: boolean;
  description: string;
}

export interface AncestryResults {
  primaryPopulation: string;
  confidence: number;
  probabilities: Record<string, number>;
  pcaCoordinates?: number[];
}

export interface PgsResults {
  trait: string;
  pgsId: string;
  score: number;
  percentile: number;
  populationMean: number;
  populationStd: number;
  interpretation: string;
}

export interface PipelineMetrics {
  totalDuration: number;
  stageDurations: Record<string, number>;
  peakMemory: number;
  cpuUtilization: number;
  diskUsed: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
