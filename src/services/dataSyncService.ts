import { UniversityApplication, TodoMaterial } from '../types';

const STORAGE_KEY = 'hk_my_applications_data_v2';

export function getApplications(): UniversityApplication[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveApplication(
  appData: Omit<UniversityApplication, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): UniversityApplication {
  const list = getApplications();
  const now = new Date().toISOString();

  if (appData.id) {
    const updated = list.map(item => {
      if (item.id === appData.id) {
        return {
          ...item,
          ...appData,
          updatedAt: now
        } as UniversityApplication;
      }
      return item;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated.find(i => i.id === appData.id)!;
  } else {
    const newApp: UniversityApplication = {
      ...appData,
      id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: now,
      updatedAt: now
    };
    const updated = [newApp, ...list];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return newApp;
  }
}

export function deleteApplication(id: string): void {
  const list = getApplications();
  const updated = list.filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function toggleMaterial(appId: string, materialId: string): void {
  const list = getApplications();
  const updated = list.map(item => {
    if (item.id === appId) {
      const mats = item.materials.map(m => {
        if (m.id === materialId) {
          return { ...m, isDone: !m.isDone };
        }
        return m;
      });
      return { ...item, materials: mats, updatedAt: new Date().toISOString() };
    }
    return item;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function addMaterial(appId: string, name: string): void {
  if (!name.trim()) return;
  const list = getApplications();
  const newMat: TodoMaterial = {
    id: `mat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: name.trim(),
    isDone: false
  };

  const updated = list.map(item => {
    if (item.id === appId) {
      return {
        ...item,
        materials: [...item.materials, newMat],
        updatedAt: new Date().toISOString()
      };
    }
    return item;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function deleteMaterial(appId: string, materialId: string): void {
  const list = getApplications();
  const updated = list.map(item => {
    if (item.id === appId) {
      return {
        ...item,
        materials: item.materials.filter(m => m.id !== materialId),
        updatedAt: new Date().toISOString()
      };
    }
    return item;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function exportBackupJSON(): string {
  const data = {
    version: '2.0',
    exportTime: new Date().toISOString(),
    applications: getApplications()
  };
  return JSON.stringify(data, null, 2);
}

export function importBackupJSON(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr);
    if (data.applications && Array.isArray(data.applications)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.applications));
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
