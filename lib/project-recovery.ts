import AsyncStorage from '@react-native-async-storage/async-storage';

const PROJECTS_KEY = '@artland_recent_projects';
const MAX_PROJECTS = 3;

export interface SavedProject {
  id: string;
  timestamp: number;
  thumbnail?: string;
  state: any;
}

export async function saveProject(state: any, thumbnail?: string): Promise<void> {
  try {
    const existing = await getRecentProjects();
    const project: SavedProject = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      thumbnail,
      state,
    };
    const updated = [project, ...existing].slice(0, MAX_PROJECTS);
    await AsyncStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
  } catch {}
}

export async function getRecentProjects(): Promise<SavedProject[]> {
  try {
    const data = await AsyncStorage.getItem(PROJECTS_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return [];
}

export async function deleteProject(id: string): Promise<void> {
  try {
    const existing = await getRecentProjects();
    const updated = existing.filter(p => p.id !== id);
    await AsyncStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
  } catch {}
}

export async function clearProjects(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PROJECTS_KEY);
  } catch {}
}
