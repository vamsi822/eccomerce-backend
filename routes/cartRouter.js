import express from "express";
import { addToCart, getUserCart, updateUserCart } from "../controllers/cartController.js";
import userAuth from "../middleware/userAuth.js";


const cartRouter = express.Router();
cartRouter.post('/add',userAuth,addToCart);
cartRouter.post('/get',userAuth,getUserCart);
cartRouter.post('/update',userAuth,updateUserCart);

export default cartRouter;