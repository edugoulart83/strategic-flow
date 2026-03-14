import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, objectivesTable } from "@workspace/db";
import {
  ListObjectivesParams,
  ListObjectivesQueryParams,
  CreateObjectiveParams,
  CreateObjectiveBody,
  UpdateObjectiveParams,
  UpdateObjectiveBody,
  DeleteObjectiveParams,
  ListObjectivesResponse,
  UpdateObjectiveResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/companies/:companyId/objectives", async (req, res): Promise<void> => {
  const params = ListObjectivesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const query = ListObjectivesQueryParams.safeParse(req.query);

  let items = await db.select().from(objectivesTable).where(eq(objectivesTable.companyId, params.data.companyId)).orderBy(objectivesTable.createdAt);

  if (query.success && query.data.area) {
    items = items.filter(i => i.area === query.data.area);
  }

  res.json(ListObjectivesResponse.parse(items));
});

router.post("/companies/:companyId/objectives", async (req, res): Promise<void> => {
  const params = CreateObjectiveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateObjectiveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(objectivesTable).values({ companyId: params.data.companyId, ...parsed.data }).returning();
  res.status(201).json(item);
});

router.patch("/companies/:companyId/objectives/:id", async (req, res): Promise<void> => {
  const params = UpdateObjectiveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateObjectiveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(objectivesTable).set(parsed.data).where(and(eq(objectivesTable.id, params.data.id), eq(objectivesTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "Objective not found" });
    return;
  }
  res.json(UpdateObjectiveResponse.parse(item));
});

router.delete("/companies/:companyId/objectives/:id", async (req, res): Promise<void> => {
  const params = DeleteObjectiveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(objectivesTable).where(and(eq(objectivesTable.id, params.data.id), eq(objectivesTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "Objective not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
