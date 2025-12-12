import { CookLog, CookNote } from '@/types';
import { generateId } from './calculations';

const STORAGE_KEY = 'eigenstate_cook_logs';

// Get all cook logs from localStorage
export function getAllCookLogs(): CookLog[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error reading cook logs:', error);
    return [];
  }
}

// Get a single cook log by ID
export function getCookLog(id: string): CookLog | null {
  const logs = getAllCookLogs();
  return logs.find(log => log.id === id) || null;
}

// Save a cook log (create or update)
export function saveCookLog(log: CookLog): void {
  if (typeof window === 'undefined') return;

  const logs = getAllCookLogs();
  const existingIndex = logs.findIndex(l => l.id === log.id);

  log.updatedAt = new Date().toISOString();

  if (existingIndex >= 0) {
    logs[existingIndex] = log;
  } else {
    logs.unshift(log);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

// Create a new cook log
export function createCookLog(
  serveDate: string,
  serveTime: string,
  pizzaCount: number,
  includeExtra: boolean
): CookLog {
  const now = new Date().toISOString();

  return {
    id: generateId(),
    createdAt: now,
    updatedAt: now,
    serveDate,
    serveTime,
    pizzaCount,
    includeExtra,
    completedSteps: {},
    measurements: {},
    notes: [],
    status: 'planning',
  };
}

// Delete a cook log
export function deleteCookLog(id: string): void {
  if (typeof window === 'undefined') return;

  const logs = getAllCookLogs();
  const filtered = logs.filter(log => log.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

// Add a note to a cook log
export function addNote(
  logId: string,
  content: string,
  category: CookNote['category'],
  stepId?: string
): CookNote | null {
  const log = getCookLog(logId);
  if (!log) return null;

  const note: CookNote = {
    id: generateId(),
    timestamp: new Date().toISOString(),
    content,
    category,
    stepId,
  };

  log.notes.push(note);
  saveCookLog(log);

  return note;
}

// Update step completion
export function updateStepCompletion(
  logId: string,
  stepId: string,
  completed: boolean
): void {
  const log = getCookLog(logId);
  if (!log) return;

  log.completedSteps[stepId] = completed;
  saveCookLog(log);
}

// Update measurement
export function updateMeasurement(
  logId: string,
  measurementId: string,
  value: string
): void {
  const log = getCookLog(logId);
  if (!log) return;

  log.measurements[measurementId] = value;
  saveCookLog(log);
}

// Update AI summary
export function updateAISummary(logId: string, summary: string): void {
  const log = getCookLog(logId);
  if (!log) return;

  log.aiSummary = summary;
  saveCookLog(log);
}

// Update status
export function updateStatus(logId: string, status: CookLog['status']): void {
  const log = getCookLog(logId);
  if (!log) return;

  log.status = status;
  saveCookLog(log);
}

// Export cook log as JSON
export function exportCookLog(id: string): string | null {
  const log = getCookLog(id);
  if (!log) return null;
  return JSON.stringify(log, null, 2);
}

// Import cook log from JSON
export function importCookLog(jsonStr: string): CookLog | null {
  try {
    const log = JSON.parse(jsonStr) as CookLog;
    log.id = generateId(); // Generate new ID to avoid conflicts
    log.createdAt = new Date().toISOString();
    log.updatedAt = new Date().toISOString();
    saveCookLog(log);
    return log;
  } catch (error) {
    console.error('Error importing cook log:', error);
    return null;
  }
}
