import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, swotItemsTable } from "@workspace/db";
import {
  GetSwotParams,
  CreateSwotItemParams,
  CreateSwotItemBody,
  UpdateSwotItemParams,
  UpdateSwotItemBody,
  DeleteSwotItemParams,
  GetSwotResponse,
  UpdateSwotItemResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/companies/:companyId/swot", async (req, res): Promise<void> => {
  const params = GetSwotParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(swotItemsTable).where(eq(swotItemsTable.companyId, params.data.companyId)).orderBy(swotItemsTable.createdAt);
  res.json(GetSwotResponse.parse(items));
});

router.post("/companies/:companyId/swot", async (req, res): Promise<void> => {
  const params = CreateSwotItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateSwotItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(swotItemsTable).values({ companyId: params.data.companyId, ...parsed.data }).returning();
  res.status(201).json(item);
});

router.patch("/companies/:companyId/swot/:id", async (req, res): Promise<void> => {
  const params = UpdateSwotItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSwotItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(swotItemsTable).set(parsed.data).where(and(eq(swotItemsTable.id, params.data.id), eq(swotItemsTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "SWOT item not found" });
    return;
  }
  res.json(UpdateSwotItemResponse.parse(item));
});

router.delete("/companies/:companyId/swot/:id", async (req, res): Promise<void> => {
  const params = DeleteSwotItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(swotItemsTable).where(and(eq(swotItemsTable.id, params.data.id), eq(swotItemsTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "SWOT item not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
