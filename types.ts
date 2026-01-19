
export type FocusLevel = 'A' | 'B' | 'C' | 'D';

export interface Session {
  id: string;
  startTime: number;
  durationMinutes: number;
  type: 'focus' | 'break';
  goal: string;
  focusLevel?: FocusLevel;
  distractions: number;
  completed: boolean;
}

export interface Settings {
  focusDuration: number;
  breakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
  lockMode: boolean;
  whitelistUrls: string[];
  unlockKey: string;
}

export const FOCUS_LEVEL_MAP: Record<FocusLevel, { score: number; label: string; color: string }> = {
  'A': { score: 100, label: '心流专注', color: 'bg-green-500' },
  'B': { score: 80, label: '比较专注', color: 'bg-blue-500' },
  'C': { score: 60, label: '一般专注', color: 'bg-yellow-500' },
  'D': { score: 40, label: '比较分心', color: 'bg-red-500' },
};
