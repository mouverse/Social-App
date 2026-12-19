import { GraphQLID, GraphQLNonNull } from "graphql";
import { gqlResolver, paginationArgs } from "../../../common/graphql";
import { chatResolver } from "./chat.resolver";
import { chatHistoryResponse } from "./chat.types";

class ChatGQLSchema {
  registerQuery = () => ({
    chatHistory: {
      type: new GraphQLNonNull(chatHistoryResponse),
      args: { userId: { type: new GraphQLNonNull(GraphQLID) }, ...paginationArgs },
      resolve: gqlResolver(chatResolver.chatHistory),
    },
  });
}

export const chatGQLSchema = new ChatGQLSchema();
