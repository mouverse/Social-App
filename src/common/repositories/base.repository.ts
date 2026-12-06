import { Model, UpdateQuery } from "mongoose";
import { Filter, PaginateOptions } from "../interfaces";

export abstract class BaseRepository<T> {
  constructor(protected readonly model: Model<T>) {}

  create(data: Partial<T>) {
    return this.model.create(data);
  }
  find(filter: Filter) {
    return this.model.find(filter);
  }
  findOne(filter: Filter) {
    return this.model.findOne(filter);
  }
  findById(id: string) {
    return this.model.findById(id);
  }
  countDocuments(filter: Filter) {
    return this.model.countDocuments(filter);
  }
  findOneAndUpdate(filter: Filter, update: UpdateQuery<T>) {
    return this.model.findOneAndUpdate(filter, update, { returnDocument: "after", runValidators: true });
  }
  updateMany(filter: Filter, update: UpdateQuery<T>) {
    return this.model.updateMany(filter, update);
  }
  deleteOne(filter: Filter) {
    return this.model.deleteOne(filter);
  }
  deleteMany(filter: Filter) {
    return this.model.deleteMany(filter);
  }
  async paginate({ filter, page, limit, populate = [] }: PaginateOptions) {
    const [docs, count] = await Promise.all([
      this.model
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate(populate),
      this.model.countDocuments(filter),
    ]);
    return { docs, count, pages: Math.ceil(count / limit), currentPage: page };
  }
}
