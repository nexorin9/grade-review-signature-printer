/**
 * 日志模块
 * 记录 CLI 操作、状态变更、打印记录
 */

import { mkdirSync, appendFileSync } from 'fs';
import { join } from 'path';
import { existsSync } from 'fs';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
}

class Logger {
  private logDir: string;
  private currentDate: string;
  private minLevel: LogLevel = 'info';

  constructor() {
    this.logDir = join(process.cwd(), 'data', 'logs');
    this.currentDate = this.getDateString(new Date());
  }

  private getDateString(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private ensureLogDir(): void {
    try {
      mkdirSync(this.logDir, { recursive: true });
    } catch {
      // ignore
    }
  }

  private formatMessage(level: LogLevel, module: string, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.toUpperCase()}] [${module}] ${message}`;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const minIndex = levels.indexOf(this.minLevel);
    const currentIndex = levels.indexOf(level);
    return currentIndex >= minIndex;
  }

  setLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  debug(module: string, message: string): void {
    if (this.shouldLog('debug')) {
      this.log('debug', module, message);
    }
  }

  info(module: string, message: string): void {
    if (this.shouldLog('info')) {
      this.log('info', module, message);
    }
  }

  warn(module: string, message: string): void {
    if (this.shouldLog('warn')) {
      this.log('warn', module, message);
    }
  }

  error(module: string, message: string): void {
    if (this.shouldLog('error')) {
      this.log('error', module, message);
    }
  }

  private log(level: LogLevel, module: string, message: string): void {
    this.ensureLogDir();
    const formatted = this.formatMessage(level, module, message);
    const logFile = join(this.logDir, `grade-review-${this.currentDate}.log`);

    try {
      appendFileSync(logFile, formatted + '\n', 'utf-8');
    } catch {
      // ignore
    }

    // Also output to console in verbose mode
    if (level === 'error') {
      console.error(formatted);
    } else if (level === 'warn') {
      console.warn(formatted);
    }
  }
}

export const logger = new Logger();