import 'multer';
export declare class R2Service {
    private readonly s3;
    uploadImage(file: Express.Multer.File): Promise<string>;
}
