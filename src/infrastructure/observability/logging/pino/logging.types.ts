export type LogLevelName = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

export type LoggerLevel = LogLevelName | "silent";

export type LogFormatName = "level-message" | "timestamp-level-message";

export interface LoggerTransportConfig {
    level: LoggerLevel;
    format: LogFormatName;
}

export interface LoggerConfig {
    console: LoggerTransportConfig;
    file: LoggerTransportConfig & {
        directoryPath: string;
        retentionDays: number;
    };
}

export interface ParsedLogRecord {
    level: number;
    levelName: LogLevelName;
    levelLabel: string;
    time: number;
    msg: string;
    context: Record<string, unknown>;
    errorStack?: string;
}
