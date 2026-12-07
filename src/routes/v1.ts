import { Router } from "express";
import { authRouter } from "../modules/auth/auth.routes.js";
import { scamRouter } from "../modules/scam/scam.routes.js";
import { schemeRouter } from "../modules/schemes/scheme.routes.js";
import { documentRouter } from "../modules/documents/document.routes.js";
import { assistantRouter } from "../modules/assistant/assistant.routes.js";
import { helpdeskRouter } from "../modules/helpdesk/helpdesk.routes.js";
import { dashboardRouter } from "../modules/dashboard/dashboard.routes.js";

export const v1Router = Router();

v1Router.use("/auth", authRouter);
v1Router.use("/scams", scamRouter);
v1Router.use("/schemes", schemeRouter);
v1Router.use("/documents", documentRouter);
v1Router.use("/assistant", assistantRouter);
v1Router.use("/help-requests", helpdeskRouter);
v1Router.use("/dashboard", dashboardRouter);
