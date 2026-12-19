import { graphQLAuthentication } from "../../../common/graphql";
import { GraphQLContext } from "../../../common/interfaces";
import { paginationSchema, parseInput } from "../../../common/utils";
import { postIdSchema } from "../post.validation";
import { postService } from "../post.service";

class PostResolver {
  listPosts = async (_parent: unknown, args: { page: number; limit: number }, context: GraphQLContext) => {
    const user = await graphQLAuthentication(context);
    return postService.feed(parseInput(paginationSchema, { ...args }, "args"), user);
  };

  getPost = async (_parent: unknown, args: { postId: string }, context: GraphQLContext) => {
    const user = await graphQLAuthentication(context);
    const { postId } = parseInput(postIdSchema.params, { ...args }, "args");
    return postService.get(postId, user);
  };
}

export const postResolver = new PostResolver();
