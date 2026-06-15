import apiClient from './axios.config';
import type { 
  Contest, 
  CreateContest, 
  UpdateContest,
  LeaderboardEntry,
  PaginatedResponse,
  PaginationParams 
} from '@/types';

export const contestsService = {
  list: async (params?: PaginationParams): Promise<Contest[]> => {
    const response = await apiClient.get<Contest[]>('/api/Contest', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Contest> => {
    const response = await apiClient.get<Contest>(`/api/Contest/${id}`);
    return response.data;
  },

  create: async (data: CreateContest): Promise<Contest> => {
    const response = await apiClient.post<Contest>('/api/Contest', data);
    return response.data;
  },

  update: async (id: string, data: UpdateContest): Promise<Contest> => {
    const response = await apiClient.put<Contest>(`/api/Contest/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/Contest/${id}`);
  },
};

export const leaderboardService = {
  getGlobal: async (): Promise<LeaderboardEntry[]> => {
    const response = await apiClient.get<LeaderboardEntry[]>('/api/Contest/global-leaderboard');
    return response.data;
  },

  getContestLeaderboard: async (contestId: string): Promise<LeaderboardEntry[]> => {
    const response = await apiClient.get<LeaderboardEntry[]>(`/api/Contest/${contestId}/leaderboard`);
    return response.data;
  },

  getUserRanking: async (userId: string): Promise<LeaderboardEntry> => {
    const response = await apiClient.get<LeaderboardEntry>(`/api/leaderboard/users/${userId}`);
    return response.data;
  },
};
