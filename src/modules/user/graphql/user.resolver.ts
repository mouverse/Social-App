import { graphQLAuthentication } from "../../../common/graphql";
import { NotFoundException } from "../../../common/exceptions";
import { GraphQLContext } from "../../../common/interfaces";
import { userRepository } from "../../../common/repositories";
import { parseInput } from "../../../common/utils";
import { userIdSchema } from "../user.validation";

class UserResolver {
  me = async (_parent: unknown, _args: unknown, context: GraphQLContext) => graphQLAuthentication(context);

  getUser = async (_parent: unknown, args: { userId: string }, context: GraphQLContext) => {
    await graphQLAuthentication(context);
    const { userId } = parseInput(userIdSchema, { ...args }, "args");
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundException("User not found");
    return user;
  };
}

export const userResolver = new UserResolver();
