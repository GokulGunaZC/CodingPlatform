import apiClient from './axios.config';
import type { 
  Problem, 
  CreateProblem, 
  UpdateProblem, 
  TestCase, 
  CreateTestCase,
  PaginatedResponse,
  PaginationParams 
} from '@/types';

export const problemsService = {
  list: async (params?: PaginationParams & { difficulty?: number }): Promise<Problem[]> => {
    const response = await apiClient.get<Problem[]>('/api/Problem', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Problem> => {
    const response = await apiClient.get<Problem>(`/api/Problem/${id}`);
    return response.data;
  },

  create: async (data: CreateProblem): Promise<Problem> => {
    const response = await apiClient.post<Problem>('/api/Problem', data);
    return response.data;
  },

  update: async (id: string, data: UpdateProblem): Promise<Problem> => {
    const response = await apiClient.put<Problem>(`/api/Problem/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/Problem/${id}`);
  },

  // Test cases
  addTestCase: async (problemId: string, data: Omit<CreateTestCase, 'problemId'>): Promise<TestCase> => {
    const response = await apiClient.post<TestCase>(`/api/Problem/${problemId}/testcases`, data);
    return response.data;
  },

  updateTestCase: async (testCaseId: string, data: Partial<TestCase>): Promise<TestCase> => {
    const response = await apiClient.put<TestCase>(`/api/Problem/testcases/${testCaseId}`, data);
    return response.data;
  },

  deleteTestCase: async (testCaseId: string): Promise<void> => {
    await apiClient.delete(`/api/Problem/testcases/${testCaseId}`);
  },

  // Language templates
  getTemplates: async (problemId: string): Promise<any[]> => {
    const response = await apiClient.get(`/api/Problem/${problemId}/templates`);
    return response.data;
  },

  createTemplate: async (data: any): Promise<any> => {
    const response = await apiClient.post('/api/Problem/templates', data);
    return response.data;
  },

  updateTemplate: async (id: string, data: any): Promise<any> => {
    const response = await apiClient.put(`/api/Problem/templates/${id}`, data);
    return response.data;
  },

  deleteTemplate: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/Problem/templates/${id}`);
  },
};
