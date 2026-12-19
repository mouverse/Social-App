import { GraphQLObjectType, GraphQLSchema } from "graphql";
import { chatGQLSchema } from "../chat/graphql/chat.schema";
import { postGQLSchema } from "../post/graphql/post.schema";
import { userGQLSchema } from "../user/graphql/user.schema";

export const schema = new GraphQLSchema({
  query: new GraphQLObjectType({
    name: "RootSchemaQuery",
    fields: {
      ...userGQLSchema.registerQuery(),
      ...postGQLSchema.registerQuery(),
      ...chatGQLSchema.registerQuery(),
    },
  }),
});
