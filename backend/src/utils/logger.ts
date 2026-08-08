import dotenv from 'dotenv'

dotenv.config()

/**
 * 日志级别枚举（数值越大表示越详细）
 * - error：仅错误
 * - warn：错误 + 警告
 * - info：错误 + 警告 + 一般信息（默认）
 * - debug：全部（含调试）
 */
type LogLevel = 'error' | 'warn' | 'info' | 'debug'

const LEVEL_PRIORITY: Record<LogLevel, number> = {
    error: 0,
    warn: 1,
    info: 2,
    debug: 3
}

/** 当前日志级别，由 LOG_LEVEL 环境变量控制，默认 info */
const currentLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) || 'info'

/**
 * 判断当前级别是否允许输出 target 级别。
 * 例如当前是 warn，则 info / debug 不输出。
 */
const shouldLog = (target: LogLevel): boolean =>
    LEVEL_PRIORITY[target] <= LEVEL_PRIORITY[currentLevel]

/**
 * 统一格式化日志输出。
 * - 带时间戳（ISO 格式，含时区）
 * - 带级别标签
 * - 支持多参数（错误对象会打印 message + stack）
 */
const formatOutput = (level: LogLevel, args: unknown[]): string => {
    const timestamp = new Date().toISOString()
    const tag = level.toUpperCase().padEnd(5)
    const message = args.map(arg => {
        if (arg instanceof Error) {
            return arg.stack || `${arg.name}: ${arg.message}`
        }
        if (typeof arg === 'object' && arg !== null) {
            try {
                return JSON.stringify(arg)
            } catch {
                return String(arg)
            }
        }
        return String(arg)
    }).join(' ')
    return `${timestamp} [${tag}] ${message}`
}

export const logger = {
    error(...args: unknown[]) {
        if (shouldLog('error')) console.error(formatOutput('error', args))
    },
    warn(...args: unknown[]) {
        if (shouldLog('warn')) console.warn(formatOutput('warn', args))
    },
    info(...args: unknown[]) {
        if (shouldLog('info')) console.log(formatOutput('info', args))
    },
    debug(...args: unknown[]) {
        if (shouldLog('debug')) console.log(formatOutput('debug', args))
    }
}

export default logger
