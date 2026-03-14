import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, actionPlansTable } from "@workspace/db";
import {
  ListActionPlansParams,
  CreateActionPlanParams,
  CreateActionPlanBody,
  UpdateActionPlanParams,
  UpdateActionPlanBody,
  DeleteActionPlanParams,
  ListActionPlansResponse,
  UpdateActionPlanResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/companies/:companyId/action-plans", async (req, res): Promise<void> => {
  const params = ListActionPlansParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(actionPlansTable).where(eq(actionPlansTable.companyId, params.data.companyId)).orderBy(actionPlansTable.createdAt);
  res.json(ListActionPlansResponse.parse(items));
});

router.post("/companies/:companyId/action-plans", async (req, res): Promise<void> => {
  const params = CreateActionPlanParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateActionPlanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(actionPlansTable).values({ companyId: params.data.companyId, ...parsed.data }).returning();
  res.status(201).json(item);
});

router.patch("/companies/:companyId/action-plans/:id", async (req, res): Promise<void> => {
  const params = UpdateActionPlanParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateActionPlanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(actionPlansTable).set(parsed.data).where(and(eq(actionPlansTable.id, params.data.id), eq(actionPlansTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "Action plan not found" });
    return;
  }
  res.json(UpdateActionPlanResponse.parse(item));
});

router.delete("/companies/:companyId/action-plans/:id", async (req, res): Promise<void> => {
  const params = DeleteActionPlanParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(actionPlansTable).where(and(eq(actionPlansTable.id, params.data.id), eq(actionPlansTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "Action plan not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
