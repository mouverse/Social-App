import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import {
  AWS_ACCESS_KEY_ID,
  AWS_BUCKET_NAME,
  AWS_REGION,
  AWS_SECRET_ACCESS_KEY,
} from "../../config/config.service";
import { ServiceUnavailableException } from "../exceptions";
import { UploadFileOptions } from "../interfaces";

class S3Service {
  private s3?: S3Client;

  private get client() {
    if (!AWS_REGION || !AWS_BUCKET_NAME || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY) {
      throw new ServiceUnavailableException("File storage is not configured");
    }
    this.s3 ??= new S3Client({
      region: AWS_REGION,
      credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY },
    });
    return this.s3;
  }

  private key({ file, path }: UploadFileOptions) {
    return `${path}/${randomUUID()}-${file.originalname.replace(/[^\w.-]/g, "_")}`;
  }

  async uploadFile(options: UploadFileOptions) {
    const Key = this.key(options);
    await this.client.send(
      new PutObjectCommand({
        Bucket: AWS_BUCKET_NAME,
        Key,
        Body: options.file.buffer,
        ContentType: options.file.mimetype,
        ACL: ObjectCannedACL.private,
      }),
    );
    return Key;
  }

  async uploadLargeFile(options: UploadFileOptions) {
    const Key = this.key(options);
    const upload = new Upload({
      client: this.client,
      params: {
        Bucket: AWS_BUCKET_NAME,
        Key,
        Body: options.file.buffer,
        ContentType: options.file.mimetype,
        ACL: ObjectCannedACL.private,
      },
    });
    await upload.done();
    return Key;
  }

  async deleteFile(Key: string) {
    await this.client.send(new DeleteObjectCommand({ Bucket: AWS_BUCKET_NAME, Key }));
  }
}

export const s3Service = new S3Service();
