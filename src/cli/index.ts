#!/usr/bin/env node
import { Command } from 'commander';
import * as db from '../db/init.js';
import { materialDAL, departmentDAL, signatureNodeDAL } from '../db/dal.js';
import { generateBoard } from '../countdown/board.js';
import { renderBoard } from '../print/renderer.js';
import { daysBetween } from '../countdown/calculator.js';
import { getUrgencyLevel } from '../countdown/classifier.js';
import { WorkflowState } from '../workflow/state.js';
import { logger } from '../utils/logger.js';
import inquirer from 'inquirer';
import { readFileSync } from 'fs';
import { join } from 'path';

// Load package.json for version
const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf-8'));

const program = new Command();

program
  .name('grade-review')
  .description('等级评审多部门会签进度打印台')
  .version(pkg.version);

program
  .command('init')
  .description('初始化数据库')
  .action(async () => {
    try {
      db.initDatabase();
      console.log('数据库初始化完成');
    } catch (error) {
      console.error('初始化失败:', error);
      process.exit(1);
    }
  });

program
  .command('add-material')
  .description('添加评审材料')
  .option('-n, --name <name>', '材料名称')
  .option('-c, --category <category>', '材料分类')
  .option('-d, --deadline <date>', '截止日期 (YYYY-MM-DD)')
  .action(async (options) => {
    let name = options.name;
    let category = options.category;
    let deadline = options.deadline;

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
  });

program
  .command('list-materials')
  .description('列出所有评审材料')
  .option('--json', '输出 JSON 格式')
  .action(async (options) => {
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
  });

program
  .command('status')
  .description('查看会签进度总览')
  .option('--json', '输出 JSON 格式')
  .action(async (options) => {
    const materials = materialDAL.getAll();
    const nodes = signatureNodeDAL.getAll();
    const departments = departmentDAL.getAll();

    const completed = nodes.filter((n: any) => n.status === 'COMPLETED').length;
    const signing = nodes.filter((n: any) => n.status === 'SIGNING').length;
    const overdue = nodes.filter((n: any) => {
      if (n.status === 'COMPLETED') return false;
      return new Date(n.deadline) < new Date();
    }).length;

    const stats = {
      materials: materials.length,
      departments: departments.length,
      totalNodes: nodes.length,
      completed,
      signing,
      overdue,
      completionRate: nodes.length > 0 ? Math.round((completed / nodes.length) * 100) : 0
    };

    if (options.json) {
      console.log(JSON.stringify(stats, null, 2));
      return;
    }

    console.log('\n========== 会签进度总览 ==========\n');
    console.log(`材料数: ${stats.materials}`);
    console.log(`部门数: ${stats.departments}`);
    console.log(`会签节点: ${stats.totalNodes}`);
    console.log(`已完成: ${stats.completed} | 签署中: ${stats.signing} | 超时: ${stats.overdue}`);
    console.log(`完成率: ${stats.completionRate}%`);
  });

program
  .command('print-board')
  .description('打印倒计时看板')
  .option('-o, --output <file>', '导出到文件')
  .option('--json', '输出 JSON 格式')
  .action(async (options) => {
    const nodes = signatureNodeDAL.getAllWithDetails();
    const boardData = generateBoard(nodes);

    if (options.json) {
      console.log(JSON.stringify(boardData, null, 2));
      return;
    }

    const output = renderBoard(nodes, { format: 'ascii' });

    if (options.output) {
      const fs = await import('fs');
      fs.writeFileSync(options.output, output, 'utf-8');
      console.log(`看板已导出到 ${options.output}`);
    } else {
      console.log(output);
    }
  });

program
  .command('add-node')
  .description('添加会签节点')
  .option('--material-id <id>', '材料 ID')
  .option('--department-id <id>', '部门 ID')
  .option('--deadline <date>', '截止日期')
  .action(async (options) => {
    let materialId = options.materialId;
    let departmentId = options.departmentId;
    let deadline = options.deadline;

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

    signatureNodeDAL.create(parseInt(materialId), parseInt(departmentId), deadline);
    console.log('会签节点添加成功');
  });

program
  .command('sign')
  .description('标记会签节点已签署')
  .option('-n, --node-id <id>', '节点 ID')
  .option('-s, --signed-by <name>', '签署人')
  .option('--note <text>', '备注')
  .action(async (options) => {
    let nodeId = options.nodeId;
    let signedBy = options.signedBy;
    let note = options.note;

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

    signatureNodeDAL.addSignatureRecord(parseInt(nodeId), signedBy, note || '');
    signatureNodeDAL.updateNodeStatus(parseInt(nodeId), WorkflowState.COMPLETED);
    console.log('签署成功');
  });

program
  .command('add-department')
  .description('添加部门')
  .option('-n, --name <name>', '部门名称')
  .option('-c, --code <code>', '部门编码')
  .action(async (options) => {
    let name = options.name;
    let code = options.code;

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
  });

program
  .command('list-departments')
  .description('列出所有部门')
  .action(async () => {
    const depts = departmentDAL.getAll();

    console.log('\n========== 部门清单 ==========\n');
    depts.forEach((d: any, i: number) => {
      console.log(`${i + 1}. ${d.name} (${d.code})`);
    });
    console.log(`\n共 ${depts.length} 个部门`);
  });

program
  .command('remove-material')
  .description('删除评审材料')
  .option('-i, --id <id>', '材料 ID')
  .action(async (options) => {
    let id = options.id;

    if (!id) {
      const materials = materialDAL.getAll();
      if (materials.length === 0) {
        console.log('暂无材料');
        return;
      }
      const answers = await inquirer.prompt([
        {
          type: 'list',
          name: 'id',
          message: '选择要删除的材料:',
          choices: materials.map((m: any) => ({ name: `${m.name} (${m.category})`, value: m.id }))
        }
      ]);
      id = answers.id;
    }

    const deleted = materialDAL.delete(parseInt(id));
    if (deleted) {
      console.log(`材料 ID ${id} 已删除`);
    } else {
      console.log(`材料 ID ${id} 不存在或删除失败`);
    }
  });

program
  .command('update-material')
  .description('更新评审材料')
  .option('-i, --id <id>', '材料 ID')
  .option('-n, --name <name>', '材料名称')
  .option('-c, --category <category>', '材料分类')
  .option('-d, --deadline <date>', '截止日期 (YYYY-MM-DD)')
  .action(async (options) => {
    let id = options.id;

    if (!id) {
      const materials = materialDAL.getAll();
      if (materials.length === 0) {
        console.log('暂无材料');
        return;
      }
      const answers = await inquirer.prompt([
        {
          type: 'list',
          name: 'id',
          message: '选择要更新的材料:',
          choices: materials.map((m: any) => ({ name: `${m.name} (${m.category})`, value: m.id }))
        }
      ]);
      id = answers.id;
    }

    const data: { name?: string; category?: string; deadline?: string } = {};
    if (options.name) data.name = options.name;
    if (options.category) data.category = options.category;
    if (options.deadline) data.deadline = options.deadline;

    if (Object.keys(data).length === 0) {
      const answers = await inquirer.prompt([
        {
          type: 'list',
          name: 'field',
          message: '选择要更新的字段:',
          choices: ['名称', '分类', '截止日期']
        }
      ]);

      if (answers.field === '名称') {
        const nameAns = await inquirer.prompt([{ type: 'input', name: 'value', message: '新名称:' }]);
        data.name = nameAns.value;
      } else if (answers.field === '分类') {
        const catAns = await inquirer.prompt([{
          type: 'list',
          name: 'value',
          message: '新分类:',
          choices: ['病历管理', '药品管理', '设备管理', '人员资质', '护理管理', '医疗安全', '信息系统', '财务审计']
        }]);
        data.category = catAns.value;
      } else {
        const dateAns = await inquirer.prompt([{ type: 'input', name: 'value', message: '新截止日期 (YYYY-MM-DD):', validate: (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) || '格式错误' }]);
        data.deadline = dateAns.value;
      }
    }

    const updated = materialDAL.update(parseInt(id), data);
    if (updated) {
      console.log(`材料 ID ${id} 已更新`);
    } else {
      console.log(`材料 ID ${id} 不存在或更新失败`);
    }
  });

program
  .command('countdown')
  .description('显示倒计时列表')
  .option('--json', '输出 JSON 格式')
  .action(async (options) => {
    const nodes = signatureNodeDAL.getAll();

    const items = nodes.map((n: any) => {
      const daysLeft = daysBetween(n.deadline);
      return { ...n, daysLeft };
    }).sort((a: any, b: any) => a.daysLeft - b.daysLeft);

    if (options.json) {
      console.log(JSON.stringify(items, null, 2));
      return;
    }

    console.log('\n========== 倒计时列表 ==========\n');
    items.forEach((item: any, i: number) => {
      const status = item.daysLeft < 0 ? '已超时' : `${item.daysLeft}天`;
      console.log(`${i + 1}. 节点${item.id} | ${status}`);
    });
  });

program
  .command('overdue')
  .description('显示超时节点')
  .action(async () => {
    const nodes = signatureNodeDAL.getAll();

    const overdue = nodes.filter((n: any) => {
      if (n.status === 'COMPLETED') return false;
      return getUrgencyLevel(daysBetween(n.deadline)) === 'OVERDUE';
    });

    console.log('\n========== 超时节点 ==========\n');
    if (overdue.length === 0) {
      console.log('暂无超时节点');
    } else {
      overdue.forEach((n: any, i: number) => {
        console.log(`${i + 1}. 节点${n.id} | 截止 ${n.deadline}`);
      });
    }
  });

try {
  db.initDatabase();
} catch (e) {
  // Database already initialized or path issue - continue
}

program.parse(process.argv);