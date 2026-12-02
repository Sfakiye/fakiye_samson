import { Router } from "express";
import * as loanController from "../controllers/loanController";

const router: Router = Router();

router.get("/", loanController.getAllLoans);
router.get("/:id", loanController.getLoanById);
router.post("/", loanController.createLoan);
router.put("/:id", loanController.updateLoan);
router.delete("/:id", loanController.deleteLoan);

export default router;
