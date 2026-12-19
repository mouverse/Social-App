import { TokenType } from "../enums";
import { GraphQLContext } from "../interfaces";
import { bearerToken } from "../middlewares";
import { tokenService } from "../services";

export const graphQLAuthentication = async ({ req }: GraphQLContext) => {
  const { user } = await tokenService.verifyToken(bearerToken(req), TokenType.access);
  return user;
};
