import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __fileName = fileURLToPath(import.meta.url);
const __dirName = path.dirname(__fileName);

// load env vars
if (process.env.NODE_ENV === "development") {
  dotenv.config({ path: path.resolve(__dirName, "../config/config.env") });
}
