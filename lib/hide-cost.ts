import { cookies } from "next/headers";
import { isValidSessionToken } from "@/lib/auth";

// Strips purchase (cost) prices from API data unless the caller is a logged-in admin.
export async function hideCost<T>(data: T): Promise<T> {
  if (isValidSessionToken((await cookies()).get("token")?.value)) return data;
  return JSON.parse(JSON.stringify(data, (key, value) => (key === "purchase_price" ? undefined : value)));
}
