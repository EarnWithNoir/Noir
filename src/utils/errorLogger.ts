interface ErrorLog {
  message: string;
  timestamp: number;
  component?: string;
  severity: "low" | "medium" | "high";
}

class ErrorLogger {
  private logs: ErrorLog[] = [];
  private readonly maxLogs = 20;

  log(
    message: string,
    component?: string,
    severity: "low" | "medium" | "high" = "medium"
  ) {
    const error: ErrorLog = {
      message,
      timestamp: Date.now(),
      component,
      severity,
    };

    this.logs.push(error);

    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    if (import.meta.env.DEV) {
      console.error(`[${severity}] ${component || "App"}: ${message}`);
    }
  }

  getLogs(): ErrorLog[] {
    return [...this.logs];
  }

  clearLogs() {
    this.logs = [];
  }

  getLogCount(severity?: "low" | "medium" | "high"): number {
    if (!severity) return this.logs.length;
    return this.logs.filter((log) => log.severity === severity).length;
  }
}

export const errorLogger = new ErrorLogger();
