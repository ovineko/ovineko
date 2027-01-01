import { createRequire } from "node:module";
import { pino } from "pino";

import type { ServerOptions } from "../options";
import type { Logger } from "../types";

import { getSafeOptions } from "../options.safe";

const require = createRequire(import.meta.url);

const stringify = (v: any): string | undefined => (v ? String(v) : undefined);

export const createLogger = (options: ServerOptions): Logger =>
  pino({
    formatters: {
      level: (label) => ({ level: label.toUpperCase() }),
      log: (obj: any) => {
        const headerTraceId = stringify(obj.req?.headers?.["x-trace-id"]);
        const requestId = obj.req?.id || obj.res?.request?.id;
        const traceId = headerTraceId || obj.req?.traceId || obj.res?.request?.traceId || requestId;

        return {
          x_trace_id: traceId,
          ...obj,
        };
      },
    },
    level: getSafeOptions(options).logger.level,
    redact: ["req.headers.authorization"],
    serializers: {
      err: (err) => {
        // eslint-disable-next-line sonarjs/no-unused-vars
        const { stack: _, ...errFields } = err;
        return errFields;
      },
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    ...(options.logger?.mode === "human" && {
      transport: {
        options: {
          colorize: true,
        },
        target: require.resolve("pino-pretty"),
      },
    }),
  });
