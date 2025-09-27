import Razorpay from 'razorpay'
import { Stripe} from 'stripe'
import orderModel from "../models/ordersModel.js"
import userModel from "../models/userModel.js"
import dotenv from 'dotenv';
dotenv.config();



// Global Variable
const currency  = "inr"
const delivery_fee = "10"

// GATEWAYS
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

const razorpay = new Razorpay({
    key_id : process.env.RAZORPAY_KEY_ID,
    key_secret : process.env.RAZORPAY_SECRET_KEY
})

// COD ORDERS
const placeOrder = async (req,res) => {
    try {
        const {userId,items,amount, address} = req.body;
        const OrderData = {
            userId,
            items,
            amount,
            address,
            paymentMethod : "COD",
            payment : false,
            date : Date.now()
        }

        const newOrder = new orderModel(OrderData);
        await newOrder.save();

        await userModel.findOneAndUpdate(userId, {cardData : {}})

        res.json({success:true,message: "Order Placed!"})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error Placing Order on _OrdersController.js "+error.message})
    }
}

// Placing Order Via Stripe
const placeOrderStripe = async (req,res) => {
    try{
        console.log(req.body)
        const {address,items,amount,userId} = req.body;
        const {origin} = req.headers;

        const OrderData = {
            userId,
            items,
            amount,
            address,
            paymentMethod : "Stripe",
            payment : false,
            date : Date.now()
        }

        const newOrder = new orderModel(OrderData);
        await newOrder.save()
        console.log(items)
        const line_items = items.map((item)=>(
            {
                price_data : {
                    currency : currency,
                    product_data : {
                        name : item.name
                    },
                    unit_amount : amount * 87
                },
                quantity : item.quantity
            }
        ));
        console.log(line_items)
        line_items.push({
                price_data : {
                    currency : currency,
                    product_data : {
                        name : "Delivery Fee"
                    },
                    unit_amount : delivery_fee * 87
                },
                quantity : 1
        });
        const session = await stripe.checkout.sessions.create({
            success_url: `${origin}/verify?success=true`,
            cancel_url: `${origin}/verify?success=false`,
            line_items: line_items,
            mode: 'payment',
        })     
        res.json({success:true,url:session.url})
        
    }
    catch(error){
        console.log(error);
        res.json({success:false,message:"Error Placing Order Via Stripe on _OrdersController.js "+error.message})
    }
}

const verifyPaymentStripe = async (req,res) => {
    const {orderId, success, userId} = req.body;
    try{
        if(success === 'true'){
            await orderModel.findByIdAndUpdate(orderId,{payment:true});
            await userModel.findByIdAndUpdate(userId,{cardData: {}});
            res.json({success:true, message: "Order Placed Successfully!"});
        }
        else{
            res.json({success:false, message: "Order Not Placed!"})
        }
    }
    catch(error){
        console.log(error);
        res.json({success:false,message:"Error Verifying Order Via Stripe on _OrdersController.js "+error.message})
    }
}

export {placeOrder,placeOrderStripe,verifyPaymentStripe}