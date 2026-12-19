import { GraphQLError } from "graphql";
import { ApplicationException } from "../exceptions";
import { GraphQLContext } from "../interfaces";

export const toGraphQLError = (error: unknown) => {
  if (error instanceof GraphQLError) return error;
  if (error instanceof ApplicationException) {
    return new GraphQLError(error.message, {
      extensions: { statusCode: error.statusCode, details: error.details },
    });
  }
  console.error(error);
  return new GraphQLError("Something went wrong", { extensions: { statusCode: 500 } });
};

export const gqlResolver =
  <P, A, R>(handler: (parent: P, args: A, context: GraphQLContext) => R | Promise<R>) =>
  async (parent: P, args: A, context: GraphQLContext) => {
    try {
      return await handler(parent, args, context);
    } catch (error) {
      throw toGraphQLError(error);
    }
  };
