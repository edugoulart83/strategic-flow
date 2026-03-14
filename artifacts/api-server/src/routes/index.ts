import { Router, type IRouter } from "express";
import healthRouter from "./health";
import companiesRouter from "./companies";
import missionVisionValuesRouter from "./mission-vision-values";
import swotRouter from "./swot";
import strategiesRouter from "./strategies";
import objectivesRouter from "./objectives";
import kpisRouter from "./kpis";
import kpiLibraryRouter from "./kpi-library";
import okrsRouter from "./okrs";
import actionPlansRouter from "./action-plans";
import pdcaRouter from "./pdca";
import dashboardRouter from "./dashboard";
import reportRouter from "./report";

const router: IRouter = Router();

router.use(healthRouter);
router.use(companiesRouter);
router.use(missionVisionValuesRouter);
router.use(swotRouter);
router.use(strategiesRouter);
router.use(objectivesRouter);
router.use(kpisRouter);
router.use(kpiLibraryRouter);
router.use(okrsRouter);
router.use(actionPlansRouter);
router.use(pdcaRouter);
router.use(dashboardRouter);
router.use(reportRouter);

export default router;
