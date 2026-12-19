import {
  GraphQLEnumType,
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { Availability } from "../../../common/enums";
import { paginatedType } from "../../../common/graphql";
import { commentRepository } from "../../../common/repositories";
import { HComment, HPost } from "../../../database/models";
import { userType } from "../../user/graphql/user.types";

type CommentSource = HComment & { replies?: HComment[] };

const timestamp = (field: "createdAt" | "updatedAt") => ({
  type: GraphQLString,
  resolve: (doc: { createdAt?: Date; updatedAt?: Date }) => doc[field]?.toISOString(),
});

export const availabilityEnum = new GraphQLEnumType({
  name: "Availability",
  values: Object.fromEntries(Object.values(Availability).map((value) => [value, { value }])),
});

export const commentType: GraphQLObjectType<CommentSource> = new GraphQLObjectType<CommentSource>({
  name: "Comment",
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    content: { type: new GraphQLNonNull(GraphQLString) },
    parentId: { type: GraphQLID, resolve: (comment) => comment.parentId?.toString() ?? null },
    createdBy: { type: userType },
    replies: {
      type: new GraphQLList(new GraphQLNonNull(commentType)),
      resolve: (comment) => comment.replies ?? [],
    },
    createdAt: timestamp("createdAt"),
  }),
});

const author = { path: "createdBy", select: "firstName lastName profileImage" };

export const postType = new GraphQLObjectType<HPost>({
  name: "Post",
  fields: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    content: { type: new GraphQLNonNull(GraphQLString) },
    availability: { type: new GraphQLNonNull(availabilityEnum) },
    createdBy: { type: userType },
    comments: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(commentType))),
      resolve: (post) =>
        commentRepository
          .find({ postId: post._id, parentId: null })
          .sort({ createdAt: -1 })
          .populate([author, { path: "replies", options: { sort: { createdAt: 1 } }, populate: [author] }]),
    },
    createdAt: timestamp("createdAt"),
    updatedAt: timestamp("updatedAt"),
  },
});

export const listPostsResponse = paginatedType("ListPostsResponse", postType);
