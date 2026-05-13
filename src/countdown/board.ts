/**
 * 倒计时看板数据结构
 * 生成看板所需的数据结构
 */

import type { SignatureNodeWithDetails } from '../db/types.js';
import { daysBetween, workingDaysBetween, isOverdue } from './calculator.js';
import { getUrgencyLevel, getUrgencyDescription, getUrgencyPriority, type UrgencyLevel } from './classifier.js';

export type CountdownItem = {
  nodeId: number;
  materialId: number;
  materialName: string;
  departmentName: string;
  deadline: string;
  remainingDays: number;
  workingDays: number;
  urgencyLevel: UrgencyLevel;
  urgencyText: string;
  isCompleted: boolean;
  signedBy?: string;
  signedAt?: string;
};

export type CountdownBoard = {
  generatedAt: string;
  totalNodes: number;
  overdueNodes: number;
  criticalNodes: number;
  urgentNodes: number;
  normalNodes: number;
  completedNodes: number;
  items: CountdownItem[];
};

/**
 * 从会签节点列表生成看板数据
 * @param nodes 会签节点列表（含详情）
 * @param referenceDate 参考日期，默认为今天
 * @returns 看版面数据
 */
export function generateBoard(nodes: SignatureNodeWithDetails[], referenceDate: Date = new Date()): CountdownBoard {
  const items: CountdownItem[] = [];
  let overdueNodes = 0;
  let criticalNodes = 0;
  let urgentNodes = 0;
  let normalNodes = 0;
  let completedNodes = 0;

  for (const node of nodes) {
    const remainingDays = daysBetween(node.deadline, referenceDate);
    const workingDays = workingDaysBetween(node.deadline, referenceDate);
    const isNodeOverdue = isOverdue(node.deadline, referenceDate);
    const urgencyLevel = getUrgencyLevel(remainingDays);

    // 统计
    if (node.status === 'COMPLETED') {
      completedNodes++;
    } else if (isNodeOverdue) {
      overdueNodes++;
    } else if (urgencyLevel === 'CRITICAL') {
      criticalNodes++;
    } else if (urgencyLevel === 'URGENT') {
      urgentNodes++;
    } else {
      normalNodes++;
    }

    items.push({
      nodeId: node.id,
      materialId: node.material_id,
      materialName: node.material_name,
      departmentName: node.department_name,
      deadline: node.deadline,
      remainingDays,
      workingDays,
      urgencyLevel,
      urgencyText: getUrgencyDescription(urgencyLevel),
      isCompleted: node.status === 'COMPLETED',
      signedBy: node.signed_by,
      signedAt: node.signed_at,
    });
  }

  // 按紧迫度优先级和剩余天数排序
  items.sort((a, b) => {
    // 已完成排最后
    if (a.isCompleted !== b.isCompleted) {
      return a.isCompleted ? 1 : -1;
    }
    // 按紧迫度排序
    const priorityA = getUrgencyPriority(a.urgencyLevel);
    const priorityB = getUrgencyPriority(b.urgencyLevel);
    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }
    // 按剩余天数排序
    return a.remainingDays - b.remainingDays;
  });

  return {
    generatedAt: referenceDate.toISOString(),
    totalNodes: nodes.length,
    overdueNodes,
    criticalNodes,
    urgentNodes,
    normalNodes,
    completedNodes,
    items,
  };
}

/**
 * 按部门分组生成看板
 */
export function generateBoardByDepartment(
  nodes: SignatureNodeWithDetails[],
  referenceDate: Date = new Date()
): Map<string, CountdownBoard> {
  const board = generateBoard(nodes, referenceDate);
  const departmentBoards = new Map<string, CountdownBoard>();

  for (const item of board.items) {
    const deptName = item.departmentName;
    if (!departmentBoards.has(deptName)) {
      departmentBoards.set(deptName, {
        generatedAt: board.generatedAt,
        totalNodes: 0,
        overdueNodes: 0,
        criticalNodes: 0,
        urgentNodes: 0,
        normalNodes: 0,
        completedNodes: 0,
        items: [],
      });
    }

    const deptBoard = departmentBoards.get(deptName)!;
    deptBoard.totalNodes++;
    deptBoard.items.push(item);

    if (item.isCompleted) {
      deptBoard.completedNodes++;
    } else if (item.urgencyLevel === 'OVERDUE') {
      deptBoard.overdueNodes++;
    } else if (item.urgencyLevel === 'CRITICAL') {
      deptBoard.criticalNodes++;
    } else if (item.urgencyLevel === 'URGENT') {
      deptBoard.urgentNodes++;
    } else {
      deptBoard.normalNodes++;
    }
  }

  return departmentBoards;
}

/**
 * 按材料分组生成看板
 */
export function generateBoardByMaterial(
  nodes: SignatureNodeWithDetails[],
  referenceDate: Date = new Date()
): Map<string, CountdownBoard> {
  const board = generateBoard(nodes, referenceDate);
  const materialBoards = new Map<string, CountdownBoard>();

  for (const item of board.items) {
    const matName = item.materialName;
    if (!materialBoards.has(matName)) {
      materialBoards.set(matName, {
        generatedAt: board.generatedAt,
        totalNodes: 0,
        overdueNodes: 0,
        criticalNodes: 0,
        urgentNodes: 0,
        normalNodes: 0,
        completedNodes: 0,
        items: [],
      });
    }

    const matBoard = materialBoards.get(matName)!;
    matBoard.totalNodes++;
    matBoard.items.push(item);

    if (item.isCompleted) {
      matBoard.completedNodes++;
    } else if (item.urgencyLevel === 'OVERDUE') {
      matBoard.overdueNodes++;
    } else if (item.urgencyLevel === 'CRITICAL') {
      matBoard.criticalNodes++;
    } else if (item.urgencyLevel === 'URGENT') {
      matBoard.urgentNodes++;
    } else {
      matBoard.normalNodes++;
    }
  }

  return materialBoards;
}