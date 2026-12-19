import { IncomingMessage } from "node:http";

export interface GraphQLContext {
  req: IncomingMessage;
}
