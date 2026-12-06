import { PopulateOptions } from "mongoose";

export type Filter = Record<string, unknown>;

export interface PaginateOptions {
  filter: Filter;
  page: number;
  limit: number;
  populate?: PopulateOptions[];
}
