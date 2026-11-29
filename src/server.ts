import app from "./app.js";
import config from "./config/index.js";
import { initDB } from "./db/index.js";
const port = config.port

const main = async () => {
  try {
    await initDB()
    app.listen(port, () => {
      console.log(`The express server is running on the port: ${port}`);
    });
  } catch (error) {
    console.error("Failed to Connect Server", error);
    process.exit(1);
  }
};

main();