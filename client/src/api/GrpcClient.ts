import { createClient, createChannel } from 'nice-grpc-web';
import {
  ProductsServiceDefinition,
  type ViewProductResponse,
  type ProductsServiceClient
} from '../generated/products';
import {
  type TestimonialsCountResponse,
  TestimonialsServiceDefinition,
  type TestimonialsServiceClient
} from '../generated/testimonials';
import {
  FileServiceDefinition,
  type ReadFileResponse,
  type FileServiceClient
} from '../generated/file';
import {
  OsServiceDefinition,
  type RunCommandResponse,
  type OsServiceClient
} from '../generated/os';

export class GrpcClient {
  private static instance: GrpcClient;

  public products: ProductsServiceClient;
  public testimonials: TestimonialsServiceClient;
  public file: FileServiceClient;
  public os: OsServiceClient;

  private constructor() {
    const baseUrl = `${window.location.origin}/grpc`;
    const channel = createChannel(baseUrl);

    this.products = createClient(ProductsServiceDefinition, channel);
    this.testimonials = createClient(TestimonialsServiceDefinition, channel);
    this.file = createClient(FileServiceDefinition, channel);
    this.os = createClient(OsServiceDefinition, channel);
  }

  public static getInstance(): GrpcClient {
    if (!GrpcClient.instance) {
      GrpcClient.instance = new GrpcClient();
    }
    return GrpcClient.instance;
  }
}

export async function viewProductGrpc(
  productName: string
): Promise<ViewProductResponse> {
  const client = GrpcClient.getInstance();
  return client.products.viewProduct({ productName });
}

export async function getTestimonialsCountGrpc(
  query: string = 'select count(1) as count from testimonial'
): Promise<TestimonialsCountResponse> {
  const client = GrpcClient.getInstance();
  return client.testimonials.testimonialsCount({ query });
}

// Hardcoded allowlist of permitted file paths
const ALLOWED_FILE_PATHS = [
  'config/products/crystals/amethyst.jpg',
  'config/products/crystals/citrine.jpg',
  'config/products/crystals/rose-quartz.jpg',
  'config/products/healing/healing-bracelet.jpg',
  'config/products/jewellery/necklace.jpg',
  'config/feedback/feedback.txt'
];

export async function readFileGrpc(path: string): Promise<ReadFileResponse> {
  // Validate path against allowlist
  const safeIndex = ALLOWED_FILE_PATHS.indexOf(path);
  if (safeIndex === -1) {
    throw new Error('Operation not permitted: file path not in allowlist');
  }

  // Retrieve the safe, hardcoded value from the allowlist
  const safePath = ALLOWED_FILE_PATHS.at(safeIndex);
  if (!safePath) {
    throw new Error('Operation not permitted: invalid file path');
  }

  const client = GrpcClient.getInstance();
  return client.file.readFile({ path: safePath });
}

export async function getSpawnDataGrpc(
  command: string = 'pwd'
): Promise<RunCommandResponse> {
  const client = GrpcClient.getInstance();
  return client.os.runCommand({ command });
}
