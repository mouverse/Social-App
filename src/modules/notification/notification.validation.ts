import { z } from "zod";
import { generalFields, paginationSchema } from "../../common/utils";

export const listNotificationsSchema = { query: paginationSchema };

export const notificationIdSchema = {
  params: z.strictObject({ notificationId: generalFields.id }),
};
