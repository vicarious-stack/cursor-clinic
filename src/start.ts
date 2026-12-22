import { createClinicServer } from "./server.js";

const server = createClinicServer();
server.on("error", () => {
  console.error("Cursor Clinic could not bind to 127.0.0.1:4173.");
  process.exitCode = 1;
});
server.listen(4173, "127.0.0.1", () => console.log("Cursor Clinic: http://127.0.0.1:4173/"));
