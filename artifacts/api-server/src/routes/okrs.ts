import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, okrsTable, keyResultsTable } from "@workspace/db";
import {
  ListOkrsParams,
  CreateOkrParams,
  CreateOkrBody,
  UpdateOkrParams,
  UpdateOkrBody,
  DeleteOkrParams,
  ListKeyResultsParams,
  CreateKeyResultParams,
  CreateKeyResultBody,
  UpdateKeyResultParams,
  UpdateKeyResultBody,
  DeleteKeyResultParams,
  ListOkrsResponse,
  UpdateOkrResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// OKRs
router.get("/companies/:companyId/okrs", async (req, res): Promise<void> => {
  const params = ListOkrsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(okrsTable).where(eq(okrsTable.companyId, params.data.companyId)).orderBy(okrsTable.year, okrsTable.quarter);
  res.json(ListOkrsResponse.parse(items));
});

router.post("/companies/:companyId/okrs", async (req, res): Promise<void> => {
  const params = CreateOkrParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateOkrBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(okrsTable).values({ companyId: params.data.companyId, ...parsed.data }).returning();
  res.status(201).json(item);
});

router.patch("/companies/:companyId/okrs/:id", async (req, res): Promise<void> => {
  const params = UpdateOkrParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateOkrBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(okrsTable).set(parsed.data).where(and(eq(okrsTable.id, params.data.id), eq(okrsTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "OKR not found" });
    return;
  }
  res.json(UpdateOkrResponse.parse(item));
});

router.delete("/companies/:companyId/okrs/:id", async (req, res): Promise<void> => {
  const params = DeleteOkrParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(okrsTable).where(and(eq(okrsTable.id, params.data.id), eq(okrsTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "OKR not found" });
    return;
  }
  res.sendStatus(204);
});

// Key Results
router.get("/companies/:companyId/okrs/:okrId/key-results", async (req, res): Promise<void> => {
  const params = ListKeyResultsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(keyResultsTable).where(eq(keyResultsTable.okrId, params.data.okrId)).orderBy(keyResultsTable.createdAt);
  res.json(items);
});

router.post("/companies/:companyId/okrs/:okrId/key-results", async (req, res): Promise<void> => {
  const params = CreateKeyResultParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateKeyResultBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const progress = parsed.data.targetValue > 0 ? Math.min(100, (parsed.data.currentValue / parsed.data.targetValue) * 100) : 0;
  const [item] = await db.insert(keyResultsTable).values({ okrId: params.data.okrId, ...parsed.data, progress }).returning();
  
  // Recalculate OKR progress from key results
  const allKrs = await db.select().from(keyResultsTable).where(eq(keyResultsTable.okrId, params.data.okrId));
  const avgProgress = allKrs.length > 0 ? allKrs.reduce((sum, kr) => sum + kr.progress, 0) / allKrs.length : 0;
  await db.update(okrsTable).set({ progress: avgProgress }).where(eq(okrsTable.id, params.data.okrId));

  res.status(201).json(item);
});

router.patch("/companies/:companyId/okrs/:okrId/key-results/:id", async (req, res): Promise<void> => {
  const params = UpdateKeyResultParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateKeyResultBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(keyResultsTable).where(eq(keyResultsTable.id, params.data.id));
  if (!existing.length) {
    res.status(404).json({ error: "Key result not found" });
    return;
  }

  const current = existing[0];
  const currentVal = parsed.data.currentValue ?? current.currentValue;
  const targetVal = parsed.data.targetValue ?? current.targetValue;
  const progress = targetVal > 0 ? Math.min(100, (currentVal / targetVal) * 100) : 0;

  const [item] = await db.update(keyResultsTable).set({ ...parsed.data, progress }).where(eq(keyResultsTable.id, params.data.id)).returning();

  // Recalculate OKR progress
  const allKrs = await db.select().from(keyResultsTable).where(eq(keyResultsTable.okrId, params.data.okrId));
  const avgProgress = allKrs.length > 0 ? allKrs.reduce((sum, kr) => sum + kr.progress, 0) / allKrs.length : 0;
  await db.update(okrsTable).set({ progress: avgProgress }).where(eq(okrsTable.id, params.data.okrId));

  res.json(item);
});

router.delete("/companies/:companyId/okrs/:okrId/key-results/:id", async (req, res): Promise<void> => {
  const params = DeleteKeyResultParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(keyResultsTable).where(eq(keyResultsTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Key result not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
