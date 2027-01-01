import type { Static, TSchema } from "@fastify/type-provider-typebox";
import type {
  FastifyBaseLogger,
  FastifyInstance as FastifyFastifyInstance,
  RawReplyDefaultExpression,
  RawRequestDefaultExpression,
  RawServerDefault,
} from "fastify";

import type closeWithGrace from "close-with-grace";
import type { FastifyTypeProvider } from "fastify/types/type-provider";

export type Logger = FastifyBaseLogger;

export interface ServerInstance {
  fastify: FastifyInstance;
  getSwaggerJSON: () => Promise<any>;
  listen: () => Promise<ReturnType<typeof closeWithGrace>>;
  logger: FastifyBaseLogger;
}

type FastifyInstance = FastifyFastifyInstance<
  RawServerDefault,
  RawRequestDefaultExpression,
  RawReplyDefaultExpression,
  Logger,
  TypeBoxTypeProvider
>;

interface TypeBoxTypeProvider extends FastifyTypeProvider {
  serializer: FastifyTypeProvider["schema"] extends TSchema
    ? Static<FastifyTypeProvider["schema"]>
    : unknown;
  validator: FastifyTypeProvider["schema"] extends TSchema
    ? Static<FastifyTypeProvider["schema"]>
    : unknown;
}
