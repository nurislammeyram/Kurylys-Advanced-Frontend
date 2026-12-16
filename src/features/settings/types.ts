export interface Settings {
  theme: 'system' | 'light' | 'dark';
  notifyNewWork: boolean;
  notifyFinishedWork: boolean;
  /** Which requests the mock server should reject, to demonstrate error handling. */
  mockFailure: 'none' | 'writes' | 'all';
}

export const defaultSettings: Settings = {
  theme: 'system',
  notifyNewWork: true,
  notifyFinishedWork: true,
  mockFailure: 'none',
};
