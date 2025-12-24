import dotenv from "dotenv";
dotenv.config();

import { startJobs } from "./jobs/exportUsers.js";

startJobs();
setInterval(() => {}, 1 << 30);
