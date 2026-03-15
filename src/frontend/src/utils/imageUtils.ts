import { HttpAgent } from "@icp-sdk/core/agent";
import type { Identity } from "@icp-sdk/core/agent";
import { loadConfig } from "../config";
import { StorageClient } from "./StorageClient";

let configCache: {
  storage_gateway_url: string;
  backend_canister_id: string;
  project_id: string;
  bucket_name: string;
  backend_host?: string;
} | null = null;

async function getConfig() {
  if (!configCache) {
    configCache = await loadConfig();
  }
  return configCache;
}

export async function uploadImage(
  file: File,
  identity?: Identity,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const config = await getConfig();
  const agent = new HttpAgent({
    ...(identity ? { identity } : {}),
    host: config.backend_host,
  });
  if (config.backend_host?.includes("localhost")) {
    await agent.fetchRootKey().catch(() => {});
  }
  const storageClient = new StorageClient(
    config.bucket_name,
    config.storage_gateway_url,
    config.backend_canister_id,
    config.project_id,
    agent,
  );
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { hash } = await storageClient.putFile(bytes, onProgress);
  return hash;
}

export async function getImageUrl(blobId: string): Promise<string> {
  if (!blobId) return "";
  if (
    blobId.startsWith("blob:") ||
    blobId.startsWith("data:") ||
    blobId.startsWith("http")
  ) {
    return blobId;
  }
  const config = await getConfig();
  if (config.storage_gateway_url === "nogateway") {
    return "";
  }
  return `${config.storage_gateway_url}/v1/blob/?blob_hash=${encodeURIComponent(blobId)}&owner_id=${encodeURIComponent(config.backend_canister_id)}&project_id=${encodeURIComponent(config.project_id)}`;
}

export function formatPrice(paise: bigint): string {
  const rupees = Number(paise) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(rupees);
}
