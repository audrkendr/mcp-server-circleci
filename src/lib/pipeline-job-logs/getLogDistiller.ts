/**
 * Utility tool to optimize and distill massive raw CircleCI logs 
 * into high-density RAG payloads for downstream AI models.
 */

export class CircleCILogDistiller {
  private rawLog: string;

  constructor(rawLog: string) {
    this.rawLog = rawLog;
  }

  /**
   * Scans raw log text arrays, extracting isolated test failures and stack traces
   * @returns String containing concentrated log exceptions or a trailing safety chunk fallback
   */
  public distill = (): string => {
    const lines = this.rawLog.split('\n');
    const failurePatterns = [
      /ERROR:/i,
      /FAIL:/i,
      /Exception in thread/i,
      /Traceback \(most recent call\)/i,
      /process exited with status/i,
      /failed/i,
      /invalid/i,
    ];

    const optimizedLines: string[] = [];
    let captureWindow = false;
    let windowLinesRemaining = 0;

    for (const line of lines) {
      const isFailureTrigger = failurePatterns.some((pattern) => pattern.test(line));

      if (isFailureTrigger) {
        captureWindow = true;
        windowLinesRemaining = Math.max(windowLinesRemaining, 20);
      }

      if (captureWindow && windowLinesRemaining > 0) {
        optimizedLines.push(line);
        windowLinesRemaining--;
      } else {
        captureWindow = false;
      }
    }

    if (optimizedLines.length === 0) {
      return (
        '[WARNING: No classic error patterns detected. Returning trailing 100 lines for safety]\n' +
        lines.slice(-100).join('\n')
      );
    }

    return optimizedLines.join('\n');
  };
}