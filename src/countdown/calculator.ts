/**
 * 倒计时计算模块
 * 计算剩余天数、工作日天数
 */

/**
 * 计算两个日期之间的天数差异
 * @param deadline 截止日期 (ISO 字符串或 YYYY-MM-DD 格式)
 * @param referenceDate 参考日期，默认为今天
 * @returns 天数差异（负数表示已超时）
 */
export function daysBetween(deadline: string, referenceDate: Date = new Date()): number {
  const deadlineDate = new Date(deadline);
  const reference = new Date(referenceDate);

  // 标准化到当天 00:00:00
  const deadlineDay = new Date(deadlineDate.getFullYear(), deadlineDate.getMonth(), deadlineDate.getDate());
  const referenceDay = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate());

  const diffMs = deadlineDay.getTime() - referenceDay.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * 计算剩余天数（不含今天）
 * @param deadline 截止日期
 * @param referenceDate 参考日期
 * @returns 剩余天数
 */
export function remainingDays(deadline: string, referenceDate: Date = new Date()): number {
  return daysBetween(deadline, referenceDate);
}

/**
 * 计算工作日天数（排除周末）
 * @param deadline 截止日期
 * @param referenceDate 参考日期
 * @returns 工作日天数
 */
export function workingDaysBetween(deadline: string, referenceDate: Date = new Date()): number {
  const deadlineDate = new Date(deadline);
  const reference = new Date(referenceDate);

  let count = 0;
  const current = new Date(reference);

  // 标准化到当天
  const deadlineDay = new Date(deadlineDate.getFullYear(), deadlineDate.getMonth(), deadlineDate.getDate());
  const referenceDay = new Date(current.getFullYear(), current.getMonth(), current.getDate());

  // 如果截止日期在参考日期之前，返回负数
  if (deadlineDay <= referenceDay) {
    return -Math.abs(workingDaysCount(referenceDay, deadlineDay));
  }

  return workingDaysCount(referenceDay, deadlineDay);
}

/**
 * 计算两个日期之间的工作日数量
 */
function workingDaysCount(startDate: Date, endDate: Date): number {
  let count = 0;
  const current = new Date(startDate);

  while (current < endDate) {
    current.setDate(current.getDate() + 1);
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
  }

  return count;
}

/**
 * 判断是否已超时
 * @param deadline 截止日期
 * @param referenceDate 参考日期
 * @returns 是否超时
 */
export function isOverdue(deadline: string, referenceDate: Date = new Date()): boolean {
  return daysBetween(deadline, referenceDate) < 0;
}

/**
 * 判断是否是今天截止
 * @param deadline 截止日期
 * @param referenceDate 参考日期
 * @returns 是否今天截止
 */
export function isDueToday(deadline: string, referenceDate: Date = new Date()): boolean {
  return daysBetween(deadline, referenceDate) === 0;
}

/**
 * 判断是否是明天截止
 * @param deadline 截止日期
 * @param referenceDate 参考日期
 * @returns 是否明天截止
 */
export function isDueTomorrow(deadline: string, referenceDate: Date = new Date()): boolean {
  return daysBetween(deadline, referenceDate) === 1;
}

/**
 * 获取倒计时描述文本
 * @param days 剩余天数
 * @returns 描述文本
 */
export function getCountdownText(days: number): string {
  if (days < 0) {
    const overdueDays = Math.abs(days);
    return `已超时 ${overdueDays} 天`;
  } else if (days === 0) {
    return '今天截止';
  } else if (days === 1) {
    return '明天截止';
  } else if (days <= 7) {
    return `${days} 天后截止`;
  } else if (days <= 30) {
    const weeks = Math.floor(days / 7);
    return `约 ${weeks} 周后截止`;
  } else {
    const months = Math.floor(days / 30);
    return `约 ${months} 个月后截止`;
  }
}