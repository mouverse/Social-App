import { graphQLAuthentication } from "../../../common/graphql";
import { GraphQLContext } from "../../../common/interfaces";
import { parseInput } from "../../../common/utils";
import { chatService } from "../chat.service";
import { chatHistorySchema } from "../chat.validation";

class ChatResolver {
  chatHistory = async (
    _parent: unknown,
    args: { userId: string; page: number; limit: number },
    context: GraphQLContext,
  ) => {
    const user = await graphQLAuthentication(context);
    return chatService.history(user.id, parseInput(chatHistorySchema, { ...args }, "args"));
  };
}

export const chatResolver = new ChatResolver();
