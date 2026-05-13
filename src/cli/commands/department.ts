import { departmentDAL } from '../../db/dal.js';
import inquirer from 'inquirer';

export async function addDepartmentHandler(options: { name?: string; code?: string }): Promise<void> {
  let { name, code } = options;

  if (!name) {
    const answers = await inquirer.prompt([
      { type: 'input', name: 'name', message: '部门名称:' }
    ]);
    name = answers.name;
  }

  if (!code) {
    const answers = await inquirer.prompt([
      { type: 'input', name: 'code', message: '部门编码:' }
    ]);
    code = answers.code;
  }

  departmentDAL.create(name!, code!);
  console.log(`部门 "${name}" 添加成功`);
}

export function listDepartmentsHandler(): void {
  const depts = departmentDAL.getAll();

  console.log('\n========== 部门清单 ==========\n');
  depts.forEach((d: any, i: number) => {
    console.log(`${i + 1}. ${d.name} (${d.code})`);
  });
  console.log(`\n共 ${depts.length} 个部门`);
}

export function removeDepartmentHandler(id: number): void {
  const deleted = departmentDAL.delete(id);
  if (deleted) {
    console.log(`部门 ID ${id} 已删除`);
  } else {
    console.log(`部门 ID ${id} 不存在或删除失败`);
  }
}