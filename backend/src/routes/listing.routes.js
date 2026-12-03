import { Router } from "express";
import { createListingController } from "../controller/listing.controller.js";

/** Build REST router with CRUD, overview, and feature routes for a listingType. */
export const createListingRouter = (listingType) => {
  const router = Router();
  const ctrl = createListingController(listingType);

  router.get("/", ctrl.getAll);
  router.get("/overview", ctrl.getOverview);
  router.get("/featured", ctrl.getFeatured);
  router.get("/:id", ctrl.getById);

  router.post("/", ctrl.create);
  router.put("/:id", ctrl.update);
  router.patch("/:id", ctrl.update);
  router.patch("/:id/feature", ctrl.toggleFeature);
  router.delete("/:id", ctrl.remove);

  return router;
};
