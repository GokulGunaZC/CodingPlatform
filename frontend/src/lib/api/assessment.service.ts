import apiClient from './axios.config';
import type {
  AssessmentSummary,
  AssessmentDetail,
  CreateAssessmentRequest,
  SendInviteRequest,
  InviteResponse,
  CandidateResult,
  StartSessionResponse,
  SessionState,
  TokenValidation,
} from '@/types';

export const assessmentService = {
  // Admin endpoints
  getAll: async (): Promise<AssessmentSummary[]> => {
    const res = await apiClient.get<AssessmentSummary[]>('/api/admin/assessments');
    return res.data;
  },

  getById: async (id: string): Promise<AssessmentDetail> => {
    const res = await apiClient.get<AssessmentDetail>(`/api/admin/assessments/${id}`);
    return res.data;
  },

  create: async (data: CreateAssessmentRequest): Promise<AssessmentDetail> => {
    const res = await apiClient.post<AssessmentDetail>('/api/admin/assessments', data);
    return res.data;
  },

  update: async (id: string, data: Partial<CreateAssessmentRequest>): Promise<AssessmentDetail> => {
    const res = await apiClient.put<AssessmentDetail>(`/api/admin/assessments/${id}`, data);
    return res.data;
  },

  sendInvite: async (id: string, data: SendInviteRequest): Promise<InviteResponse> => {
    const res = await apiClient.post<InviteResponse>(`/api/admin/assessments/${id}/invite`, data);
    return res.data;
  },

  getResults: async (id: string): Promise<CandidateResult[]> => {
    const res = await apiClient.get<CandidateResult[]>(`/api/admin/assessments/${id}/results`);
    return res.data;
  },

  // Candidate endpoints
  validateToken: async (token: string): Promise<TokenValidation> => {
    const res = await apiClient.get<TokenValidation>(`/api/assessment/validate-token?token=${token}`);
    return res.data;
  },

  startSession: async (token: string): Promise<StartSessionResponse> => {
    const res = await apiClient.post<StartSessionResponse>(`/api/assessment/start?token=${token}`);
    return res.data;
  },

  getSession: async (sessionId: string): Promise<SessionState> => {
    const res = await apiClient.get<SessionState>(`/api/assessment/session/${sessionId}`);
    return res.data;
  },

  finishSession: async (sessionId: string): Promise<void> => {
    await apiClient.post(`/api/assessment/finish/${sessionId}`);
  },
};
