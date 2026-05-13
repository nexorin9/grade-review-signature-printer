/**
 * 打印模板渲染引擎
 * 将数据填充到模板中
 */

import type { MaterialWithNodeCount, SignatureNodeWithDetails } from '../db/types.js';
import type { CountdownBoard } from '../countdown/board.js';
import { renderMaterialList } from './templates/material-list.js';
import { renderSignatureNodeList } from './templates/signature-node.js';
import { renderCountdownBoard, renderGroupedCountdownBoard } from './templates/countdown-board.js';
import { generateBoard, generateBoardByDepartment, generateBoardByMaterial } from '../countdown/board.js';

export type OutputFormat = 'ascii' | 'json';

export interface PrintOptions {
  format?: OutputFormat;
  grouped?: boolean;
  groupBy?: 'department' | 'material';
}

/**
 * 渲染材料清单
 */
export function renderMaterials(
  materials: MaterialWithNodeCount[],
  options: PrintOptions = {}
): string {
  if (options.format === 'json') {
    return JSON.stringify(
      {
        type: 'material-list',
        data: materials,
        generatedAt: new Date().toISOString(),
      },
      null,
      2
    );
  }

  return renderMaterialList(materials);
}

/**
 * 渲染会签节点列表
 */
export function renderNodes(
  nodes: SignatureNodeWithDetails[],
  options: PrintOptions = {}
): string {
  if (options.format === 'json') {
    return JSON.stringify(
      {
        type: 'signature-nodes',
        data: nodes,
        generatedAt: new Date().toISOString(),
      },
      null,
      2
    );
  }

  return renderSignatureNodeList(nodes);
}

/**
 * 渲染倒计时看板
 */
export function renderBoard(
  nodes: SignatureNodeWithDetails[],
  options: PrintOptions = {}
): string {
  const board = generateBoard(nodes);

  if (options.format === 'json') {
    return JSON.stringify(
      {
        type: 'countdown-board',
        data: board,
        generatedAt: new Date().toISOString(),
      },
      null,
      2
    );
  }

  if (options.grouped && options.groupBy === 'department') {
    const groupedBoard = generateBoardByDepartment(nodes);
    return renderGroupedCountdownBoard(groupedBoard, '部门');
  }

  if (options.grouped && options.groupBy === 'material') {
    const groupedBoard = generateBoardByMaterial(nodes);
    return renderGroupedCountdownBoard(groupedBoard, '材料');
  }

  return renderCountdownBoard(board);
}

/**
 * 渲染统计数据
 */
export function renderStatistics(
  nodes: SignatureNodeWithDetails[],
  options: PrintOptions = {}
): string {
  const board = generateBoard(nodes);

  const stats = {
    total: board.totalNodes,
    overdue: board.overdueNodes,
    critical: board.criticalNodes,
    urgent: board.urgentNodes,
    normal: board.normalNodes,
    completed: board.completedNodes,
    completionRate:
      board.totalNodes > 0
        ? ((board.completedNodes / board.totalNodes) * 100).toFixed(1)
        : '0.0',
  };

  if (options.format === 'json') {
    return JSON.stringify(
      {
        type: 'statistics',
        data: stats,
        generatedAt: new Date().toISOString(),
      },
      null,
      2
    );
  }

  return `
╔════════════════════════════════════════════════════════════════════════════════════════╗
║                           📊 统计概览  -  等级评审多部门会签                         ║
╠════════════════════════════════════════════════════════════════════════════════════════╣
║  总节点数: ${stats.total.toString().padEnd(10)} │  已完成: ${stats.completed.toString().padEnd(6)} │  完成率: ${stats.completionRate}%                    ║
╠════════════════════════════════════════════════════════════════════════════════════════╣
║  超时节点: ${stats.overdue.toString().padEnd(10)} │  紧急节点: ${stats.critical.toString().padEnd(6)} │  较急节点: ${stats.urgent.toString().padEnd(6)} │  正常节点: ${stats.normal.toString().padEnd(6)} ║
╚════════════════════════════════════════════════════════════════════════════════════════╝`;
}