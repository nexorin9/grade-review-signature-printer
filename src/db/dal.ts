import { getDatabase } from './init.js';
import type {
  Material,
  Department,
  SignatureNode,
  SignatureRecord,
  SignatureNodeWithDetails,
  MaterialWithNodeCount,
  MaterialStatus,
  NodeStatus
} from './types.js';
import { WorkflowState } from '../workflow/state.js';

// Material DAL
export const materialDAL = {
  create(name: string, category: string, deadline: string): Material {
    const db = getDatabase();
    const stmt = db.prepare(
      'INSERT INTO materials (name, category, deadline, status) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(name, category, deadline, 'PENDING');
    return this.getById(result.lastInsertRowid as number)!;
  },

  getById(id: number): Material | undefined {
    const db = getDatabase();
    return db.prepare('SELECT * FROM materials WHERE id = ?').get(id) as Material | undefined;
  },

  getAll(): Material[] {
    const db = getDatabase();
    return db.prepare('SELECT * FROM materials ORDER BY deadline ASC').all() as Material[];
  },

  update(id: number, data: Partial<Pick<Material, 'name' | 'category' | 'deadline' | 'status'>>): Material | undefined {
    const db = getDatabase();
    const fields: string[] = [];
    const values: unknown[] = [];

    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.category !== undefined) {
      fields.push('category = ?');
      values.push(data.category);
    }
    if (data.deadline !== undefined) {
      fields.push('deadline = ?');
      values.push(data.deadline);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }

    if (fields.length === 0) return this.getById(id);

    fields.push("updated_at = datetime('now')");
    values.push(id);

    const stmt = db.prepare(`UPDATE materials SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);
    return this.getById(id);
  },

  delete(id: number): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM materials WHERE id = ?').run(id);
    return result.changes > 0;
  },

  getWithNodeCount(): MaterialWithNodeCount[] {
    const db = getDatabase();
    return db.prepare(`
      SELECT m.*,
        COUNT(sn.id) as node_count,
        SUM(CASE WHEN sn.status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_count
      FROM materials m
      LEFT JOIN signature_nodes sn ON m.id = sn.material_id
      GROUP BY m.id
      ORDER BY m.deadline ASC
    `).all() as MaterialWithNodeCount[];
  }
};

// Department DAL
export const departmentDAL = {
  create(name: string, code: string): Department {
    const db = getDatabase();
    const stmt = db.prepare('INSERT INTO departments (name, code) VALUES (?, ?)');
    const result = stmt.run(name, code);
    return this.getById(result.lastInsertRowid as number)!;
  },

  getById(id: number): Department | undefined {
    const db = getDatabase();
    return db.prepare('SELECT * FROM departments WHERE id = ?').get(id) as Department | undefined;
  },

  getAll(): Department[] {
    const db = getDatabase();
    return db.prepare('SELECT * FROM departments ORDER BY name ASC').all() as Department[];
  },

  delete(id: number): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM departments WHERE id = ?').run(id);
    return result.changes > 0;
  },

  getByCode(code: string): Department | undefined {
    const db = getDatabase();
    return db.prepare('SELECT * FROM departments WHERE code = ?').get(code) as Department | undefined;
  }
};

// Signature Record DAL
export const signatureRecordDAL = {
  create(node_id: number, signed_by: string, note?: string): SignatureRecord {
    const db = getDatabase();
    const stmt = db.prepare(
      'INSERT INTO signature_records (node_id, signed_by, note) VALUES (?, ?, ?)'
    );
    const result = stmt.run(node_id, signed_by, note || null);
    return this.getById(result.lastInsertRowid as number)!;
  },

  getById(id: number): SignatureRecord | undefined {
    const db = getDatabase();
    return db.prepare('SELECT * FROM signature_records WHERE id = ?').get(id) as SignatureRecord | undefined;
  },

  getByNodeId(node_id: number): SignatureRecord[] {
    const db = getDatabase();
    return db.prepare('SELECT * FROM signature_records WHERE node_id = ? ORDER BY signed_at DESC').all(node_id) as SignatureRecord[];
  },

  delete(id: number): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM signature_records WHERE id = ?').run(id);
    return result.changes > 0;
  }
};

// Signature Node DAL
export const signatureNodeDAL = {
  create(material_id: number, department_id: number, deadline: string): SignatureNode {
    const db = getDatabase();
    const stmt = db.prepare(
      'INSERT INTO signature_nodes (material_id, department_id, deadline, status) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(material_id, department_id, deadline, 'PENDING');
    return this.getById(result.lastInsertRowid as number)!;
  },

  getById(id: number): SignatureNode | undefined {
    const db = getDatabase();
    return db.prepare('SELECT * FROM signature_nodes WHERE id = ?').get(id) as SignatureNode | undefined;
  },

  getAll(): SignatureNode[] {
    const db = getDatabase();
    return db.prepare('SELECT * FROM signature_nodes ORDER BY deadline ASC').all() as SignatureNode[];
  },

  getAllNodes(): SignatureNode[] {
    return this.getAll();
  },

  getByMaterialId(material_id: number): SignatureNodeWithDetails[] {
    const db = getDatabase();
    return db.prepare(`
      SELECT sn.*, m.name as material_name, d.name as department_name,
             sr.signed_by, sr.signed_at
      FROM signature_nodes sn
      JOIN materials m ON sn.material_id = m.id
      JOIN departments d ON sn.department_id = d.id
      LEFT JOIN signature_records sr ON sn.id = sr.node_id
      WHERE sn.material_id = ?
      ORDER BY sn.deadline ASC
    `).all(material_id) as SignatureNodeWithDetails[];
  },

  getByDepartmentId(department_id: number): SignatureNodeWithDetails[] {
    const db = getDatabase();
    return db.prepare(`
      SELECT sn.*, m.name as material_name, d.name as department_name,
             sr.signed_by, sr.signed_at
      FROM signature_nodes sn
      JOIN materials m ON sn.material_id = m.id
      JOIN departments d ON sn.department_id = d.id
      LEFT JOIN signature_records sr ON sn.id = sr.node_id
      WHERE sn.department_id = ?
      ORDER BY sn.deadline ASC
    `).all(department_id) as SignatureNodeWithDetails[];
  },

  update(id: number, data: Partial<Pick<SignatureNode, 'deadline' | 'status'>>): SignatureNode | undefined {
    const db = getDatabase();
    const fields: string[] = [];
    const values: unknown[] = [];

    if (data.deadline !== undefined) {
      fields.push('deadline = ?');
      values.push(data.deadline);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }

    if (fields.length === 0) return this.getById(id);

    fields.push("updated_at = datetime('now')");
    values.push(id);

    const stmt = db.prepare(`UPDATE signature_nodes SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);
    return this.getById(id);
  },

  delete(id: number): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM signature_nodes WHERE id = ?').run(id);
    return result.changes > 0;
  },

  getAllWithDetails(): SignatureNodeWithDetails[] {
    const db = getDatabase();
    return db.prepare(`
      SELECT sn.*, m.name as material_name, d.name as department_name,
             sr.signed_by, sr.signed_at
      FROM signature_nodes sn
      JOIN materials m ON sn.material_id = m.id
      JOIN departments d ON sn.department_id = d.id
      LEFT JOIN signature_records sr ON sn.id = sr.node_id
      ORDER BY sn.deadline ASC
    `).all() as SignatureNodeWithDetails[];
  },

  getOverdue(): SignatureNodeWithDetails[] {
    const db = getDatabase();
    const today = new Date().toISOString().split('T')[0];
    return db.prepare(`
      SELECT sn.*, m.name as material_name, d.name as department_name,
             sr.signed_by, sr.signed_at
      FROM signature_nodes sn
      JOIN materials m ON sn.material_id = m.id
      JOIN departments d ON sn.department_id = d.id
      LEFT JOIN signature_records sr ON sn.id = sr.node_id
      WHERE sn.deadline < ? AND sn.status NOT IN ('COMPLETED', 'TIMEOUT')
      ORDER BY sn.deadline ASC
    `).all(today) as SignatureNodeWithDetails[];
  },

  getNodesByStatus(status: WorkflowState): SignatureNode[] {
    const db = getDatabase();
    return db.prepare('SELECT * FROM signature_nodes WHERE status = ? ORDER BY deadline ASC').all(status) as SignatureNode[];
  },

  updateNodeStatus(id: number, status: WorkflowState): boolean {
    const db = getDatabase();
    const result = db.prepare(
      "UPDATE signature_nodes SET status = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(status, id);
    return result.changes > 0;
  },

  addSignatureRecord(nodeId: number, signedBy: string, note: string | null): SignatureRecord {
    return signatureRecordDAL.create(nodeId, signedBy, note || undefined);
  }
};