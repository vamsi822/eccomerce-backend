import JWT from 'jsonwebtoken'

const adminAuth = async (req,res,next) =>{
    try{
        const {token} = req.headers;
        if(!token){
            return res.json({success: false, message: "User Not Authorized!"});
        }
        const token_decode = JWT.verify(token,process.env.JWT_SECRET_KEY);
        if(token_decode.id !== process.env.ADMIN_EMAIL+"1234567890"){
            return res.json({success:false, message:"Invalid Token. Please Authorize again!"});
        }
        next();
    }
    catch(err){
        console.log("Error checking Admin Access _AdminAuth.js: ",err);
        res.json({success:false,message:err})
    }
}

export default adminAuth;