import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, kpisTable } from "@workspace/db";
import {
  ListKpisParams,
  CreateKpiParams,
  CreateKpiBody,
  UpdateKpiParams,
  UpdateKpiBody,
  DeleteKpiParams,
  ListKpisResponse,
  UpdateKpiResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/companies/:companyId/kpis", async (req, res): Promise<void> => {
  const params = ListKpisParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(kpisTable).where(eq(kpisTable.companyId, params.data.companyId)).orderBy(kpisTable.createdAt);
  res.json(ListKpisResponse.parse(items));
});

router.post("/companies/:companyId/kpis", async (req, res): Promise<void> => {
  const params = CreateKpiParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateKpiBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(kpisTable).values({ companyId: params.data.companyId, ...parsed.data }).returning();
  res.status(201).json(item);
});

router.patch("/companies/:companyId/kpis/:id", async (req, res): Promise<void> => {
  const params = UpdateKpiParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateKpiBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(kpisTable).set(parsed.data).where(and(eq(kpisTable.id, params.data.id), eq(kpisTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "KPI not found" });
    return;
  }
  res.json(UpdateKpiResponse.parse(item));
});

router.delete("/companies/:companyId/kpis/:id", async (req, res): Promise<void> => {
  const params = DeleteKpiParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(kpisTable).where(and(eq(kpisTable.id, params.data.id), eq(kpisTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "KPI not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
