import { GraphQLEnumType, GraphQLID, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { Gender } from "../../../common/enums";
import { HUser } from "../../../database/models";

export const genderEnum = new GraphQLEnumType({
  name: "Gender",
  values: Object.fromEntries(Object.values(Gender).map((value) => [value, { value }])),
});

const publicFields = {
  id: { type: new GraphQLNonNull(GraphQLID) },
  firstName: { type: new GraphQLNonNull(GraphQLString) },
  lastName: { type: new GraphQLNonNull(GraphQLString) },
  fullName: { type: new GraphQLNonNull(GraphQLString) },
  profileImage: { type: GraphQLString },
  createdAt: { type: GraphQLString, resolve: (user: { createdAt?: Date }) => user.createdAt?.toISOString() },
};

export const userType = new GraphQLObjectType<HUser>({ name: "User", fields: publicFields });

export const profileType = new GraphQLObjectType<HUser>({
  name: "Profile",
  fields: {
    ...publicFields,
    email: { type: new GraphQLNonNull(GraphQLString) },
    gender: { type: genderEnum },
  },
});
