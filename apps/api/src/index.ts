import dotenv from "dotenv";
import { buildApp } from "./app.js";

dotenv.config({ path: "../../.env" });

const app = await buildApp();
const port = Number(process.env.PORT ?? 3100);
const host = process.env.HOST ?? "127.0.0.1";

try {
  await app.listen({ port, host });
} catch (error) {
  app.log.error(error);
  process.exitCode = 1;
}
