/**
 * 倒计时分级分类器
 * 根据天数分级：紧急≤3天、正常≤7天、超时>0
 */

export type UrgencyLevel = 'CRITICAL' | 'URGENT' | 'NORMAL' | 'OVERDUE';

/**
 * 获取紧迫度等级
 * @param days 剩余天数
 * @returns 紧迫度等级
 */
export function getUrgencyLevel(days: number): UrgencyLevel {
  if (days < 0) {
    return 'OVERDUE';
  } else if (days <= 3) {
    return 'CRITICAL';
  } else if (days <= 7) {
    return 'URGENT';
  } else {
    return 'NORMAL';
  }
}

/**
 * 获取紧迫度描述
 * @param level 紧迫度等级
 * @returns 中文描述
 */
export function getUrgencyDescription(level: UrgencyLevel): string {
  switch (level) {
    case 'CRITICAL':
      return '紧急';
    case 'URGENT':
      return '较急';
    case 'NORMAL':
      return '正常';
    case 'OVERDUE':
      return '已超时';
  }
}

/**
 * 获取紧迫度颜色（ANSI颜色码）
 * @param level 紧迫度等级
 * @returns 颜色码
 */
export function getUrgencyColor(level: UrgencyLevel): string {
  switch (level) {
    case 'CRITICAL':
      return '\x1b[31m'; // 红色
    case 'URGENT':
      return '\x1b[33m'; // 黄色
    case 'NORMAL':
      return '\x1b[32m'; // 绿色
    case 'OVERDUE':
      return '\x1b[35m'; // 洋红/紫色
  }
}

/**
 * 获取等级对应的优先级数值（用于排序）
 * @param level 紧迫度等级
 * @returns 优先级数值，越小越高
 */
export function getUrgencyPriority(level: UrgencyLevel): number {
  switch (level) {
    case 'CRITICAL':
      return 1;
    case 'OVERDUE':
      return 2;
    case 'URGENT':
      return 3;
    case 'NORMAL':
      return 4;
  }
}