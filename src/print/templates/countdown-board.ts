/**
 * 倒计时看板 ASCII 模板
 * 用于打印倒计时看板
 */

import type { CountdownBoard, CountdownItem } from '../../countdown/board.js';
import { getUrgencyDescription } from '../../countdown/classifier.js';

/**
 * 渲染看板头部
 */
export function renderCountdownBoardHeader(board: CountdownBoard): string {
  const generatedAt = new Date(board.generatedAt).toLocaleString('zh-CN');
  return `
╔════════════════════════════════════════════════════════════════════════════════════════╗
║                        ⏰ 倒计时看板  -  等级评审多部门会签                           ║
╠════════════════════════════════════════════════════════════════════════════════════════╣
║  生成时间: ${generatedAt.padEnd(72)} ║
╠════════════════════════════════════════════════════════════════════════════════════════╣
║  汇总: 总节点 ${board.totalNodes} | 超时 ${board.overdueNodes} | 紧急 ${board.criticalNodes} | 较急 ${board.urgentNodes} | 正常 ${board.normalNodes} | 已完成 ${board.completedNodes}  ║
╠════════════════════════════════════════════════════════════════════════════════════════╣
║ ID │     材料名称     │   部门   │ 剩余天数 │ 工作日 │ 紧迫度 │   签署人   │ 截止日期 ║
╠════════════════════════════════════════════════════════════════════════════════════════╣`;
}

/**
 * 渲染单个看板项行
 */
export function renderCountdownItemRow(item: CountdownItem, index: number): string {
  const id = index.toString().padEnd(3);
  const name = item.materialName.substring(0, 14).padEnd(16);
  const dept = item.departmentName.substring(0, 8).padEnd(10);
  const daysText = item.isCompleted
    ? '完成'.padEnd(8)
    : item.remainingDays < 0
    ? `${Math.abs(item.remainingDays)}天超时`.padEnd(8)
    : `${item.remainingDays}天`.padEnd(8);
  const workingDays = item.isCompleted ? '—'.padEnd(6) : item.workingDays.toString().padEnd(6);
  const urgencyText = getUrgencyDescription(item.urgencyLevel).padEnd(8);
  const signedBy = (item.signedBy || (item.isCompleted ? '已签署' : '—')).substring(0, 10).padEnd(12);
  const deadline = item.deadline.substring(0, 10).padEnd(10);

  return `║ ${id} │ ${name} │ ${dept} │ ${daysText} │ ${workingDays} │ ${urgencyText} │ ${signedBy} │ ${deadline} ║`;
}

/**
 * 渲染看板底部
 */
export function renderCountdownBoardFooter(): string {
  return `
╚════════════════════════════════════════════════════════════════════════════════════════╝`;
}

/**
 * 渲染分隔符（按部门分组时使用）
 */
export function renderSectionDivider(title: string): string {
  return `
╠════════════════════════════════════════════════════════════════════════════════════════╣
║  📁 ${title.padEnd(81)} ║
╠════════════════════════════════════════════════════════════════════════════════════════╣`;
}

/**
 * 生成完整倒计时看板
 */
export function renderCountdownBoard(board: CountdownBoard): string {
  const lines: string[] = [renderCountdownBoardHeader(board)];

  for (let i = 0; i < board.items.length; i++) {
    lines.push(renderCountdownItemRow(board.items[i], i + 1));
  }

  lines.push(renderCountdownBoardFooter());

  return lines.join('\n');
}

/**
 * 生成分组倒计时看板（按部门或材料分组）
 */
export function renderGroupedCountdownBoard(
  groupMap: Map<string, CountdownBoard>,
  groupTitle: string = '部门'
): string {
  const lines: string[] = [];
  let globalIndex = 0;

  for (const [groupName, board] of groupMap) {
    lines.push(renderSectionDivider(`${groupTitle}: ${groupName}`));
    lines.push(renderCountdownBoardHeader(board));

    for (const item of board.items) {
      globalIndex++;
      lines.push(renderCountdownItemRow(item, globalIndex));
    }

    lines.push(renderCountdownBoardFooter());
    lines.push(''); // 空行分隔
  }

  return lines.join('\n');
}