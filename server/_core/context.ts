import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  // This deployment is a public brokerage website. Do not accept retired
  // provider sessions or perform remote user lookups. Private features remain
  // unavailable until a separately approved identity provider is integrated.
  return {
    req: opts.req,
    res: opts.res,
    user: null,
  };
}
