import { GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType } from "graphql";

export const paginationArgs = {
  page: { type: GraphQLInt, defaultValue: 1 },
  limit: { type: GraphQLInt, defaultValue: 10 },
};

export const paginatedType = (name: string, itemType: GraphQLObjectType) =>
  new GraphQLObjectType({
    name,
    fields: {
      docs: { type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(itemType))) },
      count: { type: new GraphQLNonNull(GraphQLInt) },
      pages: { type: new GraphQLNonNull(GraphQLInt) },
      currentPage: { type: new GraphQLNonNull(GraphQLInt) },
    },
  });
