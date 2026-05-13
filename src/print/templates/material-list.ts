/**
 * 材料清单 ASCII 模板
 * 用于打印材料清单
 */

import type { MaterialWithNodeCount } from '../../db/types.js';
import { getCountdownText } from '../../countdown/calculator.js';

/**
 * 渲染材料清单头部
 */
export function renderMaterialListHeader(): string {
  return `
╔══════════════════════════════════════════════════════════════════════════════╗
║                        📋 材料清单  -  等级评审多部门会签                      ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  ID  │          材料名称          │   分类   │   截止日期   │ 状态 │  会签节点  ║
╠══════════════════════════════════════════════════════════════════════════════╣`;
}

/**
 * 渲染单个材料行
 */
export function renderMaterialRow(material: MaterialWithNodeCount): string {
  const id = material.id.toString().padEnd(4);
  const name = material.name.substring(0, 20).padEnd(22);
  const category = material.category.substring(0, 8).padEnd(10);
  const deadline = material.deadline.substring(0, 10).padEnd(12);
  const status = translateStatus(material.status).padEnd(6);
  const nodeCount = `${material.completed_count}/${material.node_count}`.padEnd(6);

  return `║  ${id} │ ${name} │ ${category} │ ${deadline} │ ${status} │    ${nodeCount}  ║`;
}

/**
 * 渲染材料清单底部
 */
export function renderMaterialListFooter(total: number, completed: number): string {
  const completionRate = total > 0 ? ((completed / total) * 100).toFixed(1) : '0.0';
  return `
╠══════════════════════════════════════════════════════════════════════════════╣
║  合计: ${total} 个材料  │  已完成: ${completed} 个  │  完成率: ${completionRate}%                       ║
╚══════════════════════════════════════════════════════════════════════════════╝`;
}

/**
 * 翻译状态为中文
 */
function translateStatus(status: string): string {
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
 * 生成完整材料清单
 */
export function renderMaterialList(
  materials: MaterialWithNodeCount[],
  options: { showFooter?: boolean } = { showFooter: true }
): string {
  const lines: string[] = [renderMaterialListHeader()];

  for (const material of materials) {
    lines.push(renderMaterialRow(material));
  }

  if (options.showFooter) {
    const total = materials.length;
    const completed = materials.filter((m) => m.status === 'COMPLETED').length;
    lines.push(renderMaterialListFooter(total, completed));
  } else {
    lines.push('╚══════════════════════════════════════════════════════════════════════════════╝');
  }

  return lines.join('\n');
}