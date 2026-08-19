export interface TodoMaterial {
  id: string;
  name: string;
  isDone: boolean;
  notes?: string;
  link?: string;
}

export interface UniversityApplication {
  id: string;
  schoolName: string;
  majorName: string;
  websiteUrl: string;
  portalUrl?: string;
  deadline?: string;
  notes?: string;
  materials: TodoMaterial[];
  createdAt: string;
  updatedAt: string;
}
