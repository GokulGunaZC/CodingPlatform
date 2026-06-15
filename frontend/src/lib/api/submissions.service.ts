import apiClient from './axios.config';
import { SubmissionStatus } from '@/types';
import type { 
  Submission, 
  CreateSubmission, 
  SubmissionResult,
  PaginatedResponse,
  PaginationParams 
} from '@/types';

// Backend serializes enums as strings. Map them to numeric values.
const STATUS_MAP: Record<string, SubmissionStatus> = {
  Pending:            SubmissionStatus.Pending,
  Queued:             SubmissionStatus.Queued,
  Running:            SubmissionStatus.Running,
  Accepted:           SubmissionStatus.Accepted,
  WrongAnswer:        SubmissionStatus.WrongAnswer,
  TimeLimitExceeded:  SubmissionStatus.TimeLimitExceeded,
  MemoryLimitExceeded:SubmissionStatus.MemoryLimitExceeded,
  CompilationError:   SubmissionStatus.CompilationError,
  RuntimeError:       SubmissionStatus.RuntimeError,
  PlagiarismDetected: SubmissionStatus.PlagiarismDetected,
};

function normalizeStatus(s: any): SubmissionStatus {
  if (typeof s === 'string') return STATUS_MAP[s] ?? SubmissionStatus.Pending;
  return s as SubmissionStatus;
}

function normalizeSubmission(s: any): Submission {
  return { ...s, status: normalizeStatus(s.status) };
}

function normalizeResult(r: any): SubmissionResult {
  return { ...r, status: normalizeStatus(r.status) };
}

export const submissionsService = {
  create: async (data: CreateSubmission): Promise<{ id: string }> => {
    const response = await apiClient.post<any>('/api/Submission', data);
    return response.data;
  },

  getById: async (id: string): Promise<Submission> => {
    const response = await apiClient.get<any>(`/api/Submission/${id}`);
    return normalizeSubmission(response.data);
  },

  list: async (params?: PaginationParams & { problemId?: string; userId?: string }): Promise<PaginatedResponse<Submission>> => {
    const response = await apiClient.get<any>('/api/Submission', { params });
    return response.data;
  },

  getResult: async (id: string): Promise<SubmissionResult> => {
    const response = await apiClient.get<any>(`/api/Submission/${id}/result`);
    return normalizeResult(response.data);
  },

  runCode: async (data: { code: string; language: number; customInput: string }): Promise<any> => {
    const response = await apiClient.post('/api/Submission/run', data);
    return response.data;
  },

  getByProblem: async (problemId: string, userId?: string): Promise<Submission[]> => {
    try {
      const params: any = { problemId };
      if (userId) params.userId = userId;
      const response = await apiClient.get<any[]>('/api/Submission', { params });
      return response.data.map(normalizeSubmission);
    } catch (err) {
      console.error("Failed to fetch submissions by problem:", err);
      throw err;
    }
  },

  getByUser: async (userId: string): Promise<Submission[]> => {
    const response = await apiClient.get<any[]>('/api/Submission', { params: { userId } });
    return response.data.map(normalizeSubmission);
  },
};
