import { GraphQLID, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { paginatedType } from "../../../common/graphql";
import { HMessage } from "../../../database/models";

export const messageType = new GraphQLObjectType<HMessage>({
  name: "Message",
  fields: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    senderId: { type: new GraphQLNonNull(GraphQLID), resolve: (message) => message.senderId.toString() },
    receiverId: { type: new GraphQLNonNull(GraphQLID), resolve: (message) => message.receiverId!.toString() },
    content: { type: new GraphQLNonNull(GraphQLString) },
    createdAt: { type: GraphQLString, resolve: (message) => message.createdAt?.toISOString() },
  },
});

export const chatHistoryResponse = paginatedType("ChatHistoryResponse", messageType);
