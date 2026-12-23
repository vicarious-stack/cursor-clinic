import { createClinicServer } from "./server.js";

const port = Number(process.env.PORT || 4173);
const server = createClinicServer();
server.on("error", () => {
  console.error("Cursor Clinic could not bind to 127.0.0.1:" + port + ".");
  process.exitCode = 1;
});
server.listen(port, "127.0.0.1", () => console.log("Cursor Clinic: http://127.0.0.1:" + port + "/"));
