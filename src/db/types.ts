export type MaterialStatus = 'PENDING' | 'DISTRIBUTED' | 'SIGNING' | 'COMPLETED' | 'TIMEOUT';
export type NodeStatus = 'PENDING' | 'DISTRIBUTED' | 'SIGNING' | 'COMPLETED' | 'TIMEOUT';

export interface Material {
  id: number;
  name: string;
  category: string;
  deadline: string;
  status: MaterialStatus;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  created_at: string;
}

export interface SignatureNode {
  id: number;
  material_id: number;
  department_id: number;
  deadline: string;
  status: NodeStatus;
  created_at: string;
  updated_at: string;
}

export interface SignatureRecord {
  id: number;
  node_id: number;
  signed_by: string;
  signed_at: string;
  note: string | null;
}

// Extended types with joins
export interface SignatureNodeWithDetails extends SignatureNode {
  material_name: string;
  department_name: string;
  signed_by?: string;
  signed_at?: string;
}

export interface MaterialWithNodeCount extends Material {
  node_count: number;
  completed_count: number;
}