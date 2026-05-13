import { materialDAL, departmentDAL, signatureNodeDAL } from '../../db/dal.js';
import { daysBetween } from '../../countdown/calculator.js';
import { getUrgencyLevel } from '../../countdown/classifier.js';

export function statusHandler(options: { json?: boolean }): void {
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
}

export function countdownHandler(options: { json?: boolean }): void {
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
}

export function overdueHandler(): void {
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
}

export function statisticsHandler(options: { json?: boolean }): void {
  const nodes = signatureNodeDAL.getAllWithDetails();
  const departments = departmentDAL.getAll();

  const deptStats = departments.map((d: any) => {
    const deptNodes = nodes.filter((n: any) => n.department_id === d.id);
    const completed = deptNodes.filter((n: any) => n.status === 'COMPLETED').length;
    const total = deptNodes.length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      department: d.name,
      total,
      completed,
      rate
    };
  }).sort((a: any, b: any) => b.rate - a.rate);

  if (options.json) {
    console.log(JSON.stringify(deptStats, null, 2));
    return;
  }

  console.log('\n========== 部门完成率排行榜 ==========\n');
  deptStats.forEach((d: any, i: number) => {
    console.log(`${i + 1}. ${d.department} | 完成 ${d.completed}/${d.total} | ${d.rate}%`);
  });
}