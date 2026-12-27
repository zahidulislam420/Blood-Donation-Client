import { auth, connectMongo } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);

async function handleAuthRequest(
  handler: (request: Request) => Promise<Response>,
  request: Request,
) {
  await connectMongo();
  return handler(request);
}

export const GET = (request: Request) =>
  handleAuthRequest(handlers.GET, request);
export const POST = (request: Request) =>
  handleAuthRequest(handlers.POST, request);
