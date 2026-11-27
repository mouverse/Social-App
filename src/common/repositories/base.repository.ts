import { Model } from "mongoose";

type Filter = Record<string, unknown>;

export abstract class BaseRepository<T> {
  constructor(protected readonly model: Model<T>) {}

  create(data: Partial<T>) {
    return this.model.create(data);
  }
  findOne(filter: Filter) {
    return this.model.findOne(filter);
  }
  findById(id: string) {
    return this.model.findById(id);
  }
}
