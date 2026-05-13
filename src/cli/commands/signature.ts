import { signatureNodeDAL, materialDAL, departmentDAL } from '../../db/dal.js';
import { WorkflowState } from '../../workflow/state.js';
import inquirer from 'inquirer';

export async function addNodeHandler(options: { materialId?: string; departmentId?: string; deadline?: string }): Promise<void> {
  let { materialId, departmentId, deadline } = options;

  const materials = materialDAL.getAll();
  const depts = departmentDAL.getAll();

  if (!materialId) {
    const answers = await inquirer.prompt([
      {
        type: 'list',
        name: 'materialId',
        message: '选择材料:',
        choices: materials.map((m: any) => ({ name: m.name, value: m.id }))
      }
    ]);
    materialId = answers.materialId;
  }

  if (!departmentId) {
    const answers = await inquirer.prompt([
      {
        type: 'list',
        name: 'departmentId',
        message: '选择部门:',
        choices: depts.map((d: any) => ({ name: d.name, value: d.id }))
      }
    ]);
    departmentId = answers.departmentId;
  }

  if (!deadline) {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'deadline',
        message: '截止日期 (YYYY-MM-DD):',
        validate: (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) || '请输入正确格式的日期'
      }
    ]);
    deadline = answers.deadline;
  }

  signatureNodeDAL.create(parseInt(materialId!), parseInt(departmentId!), deadline!);
  console.log('会签节点添加成功');
}

export function listNodesHandler(options: { materialId?: number; departmentId?: number; json?: boolean }): void {
  let nodes;

  if (options.materialId) {
    nodes = signatureNodeDAL.getByMaterialId(options.materialId);
  } else if (options.departmentId) {
    nodes = signatureNodeDAL.getByDepartmentId(options.departmentId);
  } else {
    nodes = signatureNodeDAL.getAllWithDetails();
  }

  if (options.json) {
    console.log(JSON.stringify(nodes, null, 2));
    return;
  }

  if (nodes.length === 0) {
    console.log('暂无会签节点');
    return;
  }

  console.log('\n========== 会签节点清单 ==========\n');
  nodes.forEach((n: any, i: number) => {
    console.log(`${i + 1}. 材料: ${n.material_name || n.material_id} | 部门: ${n.department_name || n.department_id}`);
    console.log(`   截止: ${n.deadline} | 状态: ${n.status} | 签署人: ${n.signed_by || '—'}`);
  });
  console.log(`\n共 ${nodes.length} 条记录`);
}

export async function signHandler(options: { nodeId?: string; signedBy?: string; note?: string }): Promise<void> {
  let { nodeId, signedBy, note } = options;

  if (!nodeId) {
    const nodes = signatureNodeDAL.getAll().filter((n: any) => n.status !== 'COMPLETED');
    const answers = await inquirer.prompt([
      {
        type: 'list',
        name: 'nodeId',
        message: '选择要签署的节点:',
        choices: nodes.map((n: any) => ({ name: `材料${n.material_id}-部门${n.department_id}`, value: n.id }))
      }
    ]);
    nodeId = answers.nodeId;
  }

  if (!signedBy) {
    const answers = await inquirer.prompt([
      { type: 'input', name: 'signedBy', message: '签署人姓名:' }
    ]);
    signedBy = answers.signedBy;
  }

  signatureNodeDAL.addSignatureRecord(parseInt(nodeId!), signedBy!, note || '');
  signatureNodeDAL.updateNodeStatus(parseInt(nodeId!), WorkflowState.COMPLETED);
  console.log('签署成功');
}

export function unassignHandler(id: number): void {
  const deleted = signatureNodeDAL.delete(id);
  if (deleted) {
    console.log(`会签节点 ID ${id} 已删除`);
  } else {
    console.log(`会签节点 ID ${id} 不存在或删除失败`);
  }
}