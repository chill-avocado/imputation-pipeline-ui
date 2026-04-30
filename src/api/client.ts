import axios, { AxiosInstance } from 'axios';
import type { PipelineConfig, JobStatus, PipelineResults, PgsScore, ApiResponse } from '../types';

class PipelineApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string = '/api') {
    this.client = axios.create({
      baseURL,
      timeout: 30000,
    });
  }

  async uploadFile(file: File, sampleId: string): Promise<ApiResponse<{ filePath: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('sampleId', sampleId);

    const response = await this.client.post<ApiResponse<{ filePath: string }>>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async submitPipeline(config: PipelineConfig): Promise<ApiResponse<{ jobId: string }>> {
    const response = await this.client.post<ApiResponse<{ jobId: string }>>('/pipeline/submit', config);
    return response.data;
  }

  async getJobStatus(jobId: string): Promise<ApiResponse<JobStatus>> {
    const response = await this.client.get<ApiResponse<JobStatus>>(`/pipeline/jobs/${jobId}`);
    return response.data;
  }

  async getResults(jobId: string): Promise<ApiResponse<PipelineResults>> {
    const response = await this.client.get<ApiResponse<PipelineResults>>(`/pipeline/results/${jobId}`);
    return response.data;
  }

  async listJobs(limit: number = 50): Promise<ApiResponse<JobStatus[]>> {
    const response = await this.client.get<ApiResponse<JobStatus[]>>(`/pipeline/jobs?limit=${limit}`);
    return response.data;
  }

  async getPgsTraits(): Promise<ApiResponse<PgsScore[]>> {
    const response = await this.client.get<ApiResponse<PgsScore[]>>('/pgs/traits');
    return response.data;
  }

  async filterPgsTraits(ancestry: string, keyword?: string): Promise<ApiResponse<PgsScore[]>> {
    const params = new URLSearchParams({ ancestry });
    if (keyword) params.append('keyword', keyword);

    const response = await this.client.get<ApiResponse<PgsScore[]>>(`/pgs/traits?${params.toString()}`);
    return response.data;
  }

  async validateFile(filePath: string, inputFormat: string): Promise<ApiResponse<{ valid: boolean; variantCount: number; message: string }>> {
    const response = await this.client.post<ApiResponse<{ valid: boolean; variantCount: number; message: string }>>('/validate', {
      filePath,
      inputFormat,
    });
    return response.data;
  }

  async cancelJob(jobId: string): Promise<ApiResponse<{ cancelled: boolean }>> {
    const response = await this.client.post<ApiResponse<{ cancelled: boolean }>>(`/pipeline/jobs/${jobId}/cancel`);
    return response.data;
  }
}

export const pipelineApi = new PipelineApiClient();
