// Enums matching backend
export enum ProgrammingLanguage {
  CSharp = 1,
  Python = 2,
  Java = 3,
  Cpp = 4,
  JavaScript = 5,
}

export enum DifficultyLevel {
  Easy = 1,
  Medium = 2,
  Hard = 3,
}

export enum ContestStatus {
  Draft = 0,
  Scheduled = 1,
  Active = 2,
  Completed = 3,
  Cancelled = 4,
}

export enum SubmissionStatus {
  Pending = 0,
  Queued = 1,
  Running = 2,
  Accepted = 3,
  WrongAnswer = 4,
  TimeLimitExceeded = 5,
  MemoryLimitExceeded = 6,
  CompilationError = 7,
  RuntimeError = 8,
  PlagiarismDetected = 9,
}

// Auth Types
export interface User {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  email: string;
  userId: string;
  role: string;
}

// Assessment Types
export enum SessionStatus {
  NotStarted = 'NotStarted',
  InProgress = 'InProgress',
  Completed = 'Completed',
  Expired = 'Expired',
}

export interface AssessmentProblemItem {
  problemId: string;
  order: number;
  maxScore: number;
}

export interface AssessmentSummary {
  id: string;
  title: string;
  description: string;
  timeLimitMinutes: number;
  startWindow?: string;
  endWindow?: string;
  totalProblems: number;
  totalInvites: number;
  totalSessions: number;
  createdAt: string;
}

export interface AssessmentDetail {
  id: string;
  title: string;
  description: string;
  timeLimitMinutes: number;
  startWindow?: string;
  endWindow?: string;
  problems: AssessmentProblemItem[];
  createdAt: string;
}

export interface CreateAssessmentRequest {
  title: string;
  description: string;
  timeLimitMinutes: number;
  startWindow?: string;
  endWindow?: string;
  problems: AssessmentProblemItem[];
}

export interface SendInviteRequest {
  candidateEmail: string;
  expiresAt?: string;
}

export interface InviteResponse {
  inviteId: string;
  token: string;
  candidateEmail: string;
  inviteLink: string;
  expiresAt: string;
}

export interface ProblemResult {
  problemId: string;
  submissionId?: string;
  score: number;
  verdict: string;
  hasPlagiarismFlag: boolean;
}

export interface CandidateResult {
  sessionId: string;
  candidateUserId: string;
  candidateEmail: string;
  status: string;
  startedAt?: string;
  endedAt?: string;
  totalScore: number;
  problemsSolved: number;
  problemResults: ProblemResult[];
}

export interface StartSessionResponse {
  sessionId: string;
  assessmentTitle: string;
  timeLimitMinutes: number;
  expiresAt: string;
  problems: AssessmentProblemItem[];
}

export interface SessionState {
  sessionId: string;
  assessmentId: string;
  assessmentTitle: string;
  status: string;
  timeLimitMinutes: number;
  startedAt?: string;
  expiresAt?: string;
  secondsRemaining: number;
  problems: AssessmentProblemItem[];
}

export interface TokenValidation {
  valid: boolean;
  assessmentTitle?: string;
  timeLimitMinutes?: number;
  candidateEmail?: string;
  message?: string;
}

// Problem Types
export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  timeLimit: number;
  memoryLimit: number;
  tags: string[];
  inputFormat: string;
  outputFormat: string;
  sampleInput: string;
  sampleOutput: string;
  constraints: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProblem {
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  timeLimit: number;
  memoryLimit: number;
  tags: string[];
  inputFormat: string;
  outputFormat: string;
  sampleInput: string;
  sampleOutput: string;
  constraints: string;
}

export interface UpdateProblem {
  title?: string;
  description?: string;
  difficulty?: DifficultyLevel;
  timeLimit?: number;
  memoryLimit?: number;
  tags?: string[];
  inputFormat?: string;
  outputFormat?: string;
  sampleInput?: string;
  sampleOutput?: string;
  constraints?: string;
}

export interface TestCase {
  id: string;
  problemId: string;
  input: string;
  output: string;
  isHidden: boolean;
}

export interface CreateTestCase {
  problemId: string;
  input: string;
  output: string;
  isHidden: boolean;
}

// Contest Types
export interface Contest {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  status: ContestStatus;
  durationMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContest {
  title: string;
  description: string;
  startTime: string;
  durationMinutes: number;
}

export interface UpdateContest {
  title?: string;
  description?: string;
  startTime?: string;
  durationMinutes?: number;
}

export interface ContestProblem {
  contestId: string;
  problemId: string;
  order: number;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  score: number;
  problemsSolved: number;
  lastSubmissionTime: string;
}

// Submission Types
export interface Submission {
  id: string;
  userId: string;
  contestId: string;
  problemId: string;
  language: ProgrammingLanguage;
  code: string;
  status: SubmissionStatus;
  errorMessage?: string;
  executionTime?: number;
  memoryUsed?: number;
  submittedAt: string;
  completedAt?: string;
}

export interface CreateSubmission {
  userId: string;
  contestId: string;
  problemId: string;
  language: ProgrammingLanguage;
  code: string;
}

export interface SubmissionResult {
  id: string;
  status: SubmissionStatus;
  errorMessage?: string;
  executionTime?: number;
  memoryUsed?: number;
  testCaseResults: TestCaseResult[];
}

export interface TestCaseResult {
  testCaseId: string;
  passed: boolean;
  output?: string;
  expectedOutput?: string;
}

// Pagination
export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}
