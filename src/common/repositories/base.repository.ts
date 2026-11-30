import { Model, PopulateOptions, UpdateQuery } from "mongoose";

type Filter = Record<string, unknown>;

type PaginateOptions = {
  filter: Filter;
  page: number;
  limit: number;
  populate?: PopulateOptions;
};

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
  findOneAndUpdate(filter: Filter, update: UpdateQuery<T>) {
    return this.model.findOneAndUpdate(filter, update, { returnDocument: "after", runValidators: true });
  }
  deleteOne(filter: Filter) {
    return this.model.deleteOne(filter);
  }
  deleteMany(filter: Filter) {
    return this.model.deleteMany(filter);
  }
  async paginate({ filter, page, limit, populate }: PaginateOptions) {
    const [docs, count] = await Promise.all([
      this.model
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate(populate ? [populate] : []),
      this.model.countDocuments(filter),
    ]);
    return { docs, count, pages: Math.ceil(count / limit), currentPage: page };
  }
}
