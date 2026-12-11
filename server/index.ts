import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { SERVER_PORT } from "./config";
import { appRouter } from "./router";

const server = Bun.serve({
  port: SERVER_PORT,
  fetch: (req) => fetchRequestHandler({ endpoint: "/trpc", req, router: appRouter }),
});

console.log(`tRPC server on ${server.url}`);
