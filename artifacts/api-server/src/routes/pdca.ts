import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, pdcaTable } from "@workspace/db";
import {
  ListPdcaParams,
  CreatePdcaParams,
  CreatePdcaBody,
  UpdatePdcaParams,
  UpdatePdcaBody,
  DeletePdcaParams,
  ListPdcaResponse,
  UpdatePdcaResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/companies/:companyId/pdca", async (req, res): Promise<void> => {
  const params = ListPdcaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(pdcaTable).where(eq(pdcaTable.companyId, params.data.companyId)).orderBy(pdcaTable.createdAt);
  res.json(ListPdcaResponse.parse(items));
});

router.post("/companies/:companyId/pdca", async (req, res): Promise<void> => {
  const params = CreatePdcaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreatePdcaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(pdcaTable).values({ companyId: params.data.companyId, ...parsed.data }).returning();
  res.status(201).json(item);
});

router.patch("/companies/:companyId/pdca/:id", async (req, res): Promise<void> => {
  const params = UpdatePdcaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePdcaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(pdcaTable).set(parsed.data).where(and(eq(pdcaTable.id, params.data.id), eq(pdcaTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "PDCA cycle not found" });
    return;
  }
  res.json(UpdatePdcaResponse.parse(item));
});

router.delete("/companies/:companyId/pdca/:id", async (req, res): Promise<void> => {
  const params = DeletePdcaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(pdcaTable).where(and(eq(pdcaTable.id, params.data.id), eq(pdcaTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "PDCA cycle not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
