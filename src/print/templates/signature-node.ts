/**
 * 会签节点 ASCII 模板
 * 用于打印会签节点详情
 */

import type { SignatureNodeWithDetails } from '../../db/types.js';
import { getCountdownText, daysBetween } from '../../countdown/calculator.js';
import { getUrgencyLevel, getUrgencyDescription, getUrgencyPriority } from '../../countdown/classifier.js';

/**
 * 渲染会签节点表头
 */
export function renderSignatureNodeHeader(): string {
  return `
╔════════════════════════════════════════════════════════════════════════════════════════╗
║                         📌 会签节点详情  -  等级评审多部门会签                        ║
╠════════════════════════════════════════════════════════════════════════════════════════╣
║ ID │     材料名称     │   部门   │   截止日期   │  状态  │   签署人   │   紧迫度    ║
╠════════════════════════════════════════════════════════════════════════════════════════╣`;
}

/**
 * 渲染单个会签节点行
 */
export function renderSignatureNodeRow(node: SignatureNodeWithDetails, index: number): string {
  const id = index.toString().padEnd(3);
  const name = node.material_name.substring(0, 14).padEnd(16);
  const dept = node.department_name.substring(0, 8).padEnd(10);
  const deadline = node.deadline.substring(0, 10).padEnd(12);
  const status = translateNodeStatus(node.status).padEnd(6);
  const signedBy = (node.signed_by || '—').substring(0, 10).padEnd(12);
  const remainingDays = daysBetween(node.deadline);
  const urgencyLevel = getUrgencyLevel(remainingDays);
  const urgencyText = getUrgencyDescription(urgencyLevel).padEnd(8);

  return `║ ${id} │ ${name} │ ${dept} │ ${deadline} │ ${status} │ ${signedBy} │ ${urgencyText} ║`;
}

/**
 * 渲染会签节点表尾
 */
export function renderSignatureNodeFooter(total: number, completed: number, overdue: number): string {
  const completionRate = total > 0 ? ((completed / total) * 100).toFixed(1) : '0.0';
  return `
╠════════════════════════════════════════════════════════════════════════════════════════╣
║  合计: ${total} 个节点  │  已完成: ${completed} 个  │  超时: ${overdue} 个  │  完成率: ${completionRate}%      ║
╚════════════════════════════════════════════════════════════════════════════════════════╝`;
}

/**
 * 翻译节点状态为中文
 */
function translateNodeStatus(status: string): string {
  const statusMap: Record<string, string> = {
    'PENDING': '待分发',
    'DISTRIBUTED': '已分发',
    'SIGNING': '签署中',
    'COMPLETED': '已完成',
    'TIMEOUT': '超时',
  };
  return statusMap[status] || status;
}

/**
 * 生成完整会签节点列表
 */
export function renderSignatureNodeList(
  nodes: SignatureNodeWithDetails[],
  options: { showFooter?: boolean } = { showFooter: true }
): string {
  const lines: string[] = [renderSignatureNodeHeader()];

  nodes.forEach((node, index) => {
    lines.push(renderSignatureNodeRow(node, index + 1));
  });

  if (options.showFooter) {
    const total = nodes.length;
    const completed = nodes.filter((n) => n.status === 'COMPLETED').length;
    const overdue = nodes.filter((n) => getUrgencyPriority(getUrgencyLevel(daysBetween(n.deadline))) <= 2).length;
    lines.push(renderSignatureNodeFooter(total, completed, overdue));
  } else {
    lines.push('╚════════════════════════════════════════════════════════════════════════════════════════╝');
  }

  return lines.join('\n');
}