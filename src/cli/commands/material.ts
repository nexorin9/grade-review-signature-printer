import { materialDAL } from '../../db/dal.js';
import inquirer from 'inquirer';

export async function addMaterialHandler(options: { name?: string; category?: string; deadline?: string }): Promise<void> {
  let { name, category, deadline } = options;

  if (!name) {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'name',
        message: '材料名称:',
        validate: (v: string) => v.length > 0 || '请输入材料名称'
      }
    ]);
    name = answers.name;
  }

  if (!category) {
    const answers = await inquirer.prompt([
      {
        type: 'list',
        name: 'category',
        message: '材料分类:',
        choices: ['病历管理', '药品管理', '设备管理', '人员资质', '护理管理', '医疗安全', '信息系统', '财务审计']
      }
    ]);
    category = answers.category;
  }

  if (!deadline) {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'deadline',
        message: '截止日期 (YYYY-MM-DD):',
        validate: (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) || '请输入正确格式的日期 (YYYY-MM-DD)'
      }
    ]);
    deadline = answers.deadline;
  }

  materialDAL.create(name!, category!, deadline!);
  console.log(`材料 "${name}" 添加成功`);
}

export function listMaterialsHandler(options: { json?: boolean }): void {
  const materials = materialDAL.getAll();

  if (options.json) {
    console.log(JSON.stringify(materials, null, 2));
    return;
  }

  if (materials.length === 0) {
    console.log('暂无材料');
    return;
  }

  console.log('\n========== 评审材料清单 ==========\n');
  materials.forEach((m: any, i: number) => {
    console.log(`${i + 1}. ${m.name}`);
    console.log(`   分类: ${m.category} | 截止: ${m.deadline} | 状态: ${m.status}`);
  });
  console.log(`\n共 ${materials.length} 条记录`);
}

export function removeMaterialHandler(id: number): void {
  const deleted = materialDAL.delete(id);
  if (deleted) {
    console.log(`材料 ID ${id} 已删除`);
  } else {
    console.log(`材料 ID ${id} 不存在或删除失败`);
  }
}

export function updateMaterialHandler(id: number, data: { name?: string; category?: string; deadline?: string }): void {
  const updated = materialDAL.update(id, data);
  if (updated) {
    console.log(`材料 ID ${id} 已更新`);
  } else {
    console.log(`材料 ID ${id} 不存在或更新失败`);
  }
}