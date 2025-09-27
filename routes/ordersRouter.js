import express from 'express'
import userAuth from '../middleware/userAuth.js'
import { placeOrder, placeOrderStripe, verifyPaymentStripe } from '../controllers/ordersController.js'

const orderRouter = express.Router()

// Payment Features
orderRouter.post('/place',userAuth,placeOrder);
orderRouter.post('/stripe',userAuth,placeOrderStripe);

// Verify Payment
orderRouter.post('/verifyStripe',userAuth,verifyPaymentStripe);

export default orderRouter;