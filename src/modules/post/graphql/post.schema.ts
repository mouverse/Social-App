import { GraphQLID, GraphQLNonNull } from "graphql";
import { gqlResolver, paginationArgs } from "../../../common/graphql";
import { postResolver } from "./post.resolver";
import { listPostsResponse, postType } from "./post.types";

class PostGQLSchema {
  registerQuery = () => ({
    listPosts: {
      type: new GraphQLNonNull(listPostsResponse),
      args: paginationArgs,
      resolve: gqlResolver(postResolver.listPosts),
    },
    getPost: {
      type: new GraphQLNonNull(postType),
      args: { postId: { type: new GraphQLNonNull(GraphQLID) } },
      resolve: gqlResolver(postResolver.getPost),
    },
  });
}

export const postGQLSchema = new PostGQLSchema();
