import { GraphQLID, GraphQLNonNull } from "graphql";
import { gqlResolver } from "../../../common/graphql";
import { userResolver } from "./user.resolver";
import { profileType, userType } from "./user.types";

class UserGQLSchema {
  registerQuery = () => ({
    me: {
      type: new GraphQLNonNull(profileType),
      resolve: gqlResolver(userResolver.me),
    },
    getUser: {
      type: new GraphQLNonNull(userType),
      args: { userId: { type: new GraphQLNonNull(GraphQLID) } },
      resolve: gqlResolver(userResolver.getUser),
    },
  });
}

export const userGQLSchema = new UserGQLSchema();
