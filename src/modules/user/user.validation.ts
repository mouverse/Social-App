import { z } from "zod";
import { generalFields } from "../../common/utils";

export const userIdSchema = z.strictObject({ userId: generalFields.id });
