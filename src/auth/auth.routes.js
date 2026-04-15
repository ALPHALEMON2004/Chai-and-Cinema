import { Router } from "express";
// import { validate } from "../common/middleware/validate.middleware.js";
// import RegisterDTO from "./dto/register.dto.js";
import { handelRegister,handelLogin } from "./auth.controller.js";




const router = Router();




router.post("/register",handelRegister);

router.post("/login",handelLogin);

export default router;


