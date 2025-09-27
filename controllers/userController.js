import validator from 'validator';
import bcrypt from 'bcrypt';
import JWT from 'jsonwebtoken';
import userModel from '../models/userModel.js';

// Create Token
const createToken = (id) => {
    return JWT.sign({ id }, process.env.JWT_SECRET_KEY);
}

// Controller for User Registration
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user Exists
        const isUserExist = await userModel.findOne({ email });
        if (isUserExist) {
            return res.json({ success: false, message: "User Already Exists! Try Logging In!" });
        }

        // Validations
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Enter a Valid Email!" });
        }
        if (password.length < 8) {
            return res.json({ success: false, message: "Please Enter a Password of Min 8 Characters" });
        }

        // Encrypting Password
        const salt = await bcrypt.genSalt(10);
        const HashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            "name": name,
            "email": email,
            "password": HashedPassword
        })

        const user = await newUser.save()

        const token = createToken(user._id)
        res.json({ success: true, token });
    } catch (error) {
        console.log("Error Creating user _userController.js : " + error);
        res.json({ success: false, message: error.message })
    }
}

// Controller for User Login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validations
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Enter a Valid Email!" });
        }
        if (password.length < 8) {
            return res.json({ success: false, message: "Please Enter a Password of Min 8 Characters" });
        }
        // Check if user Exists
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "User Does not Exists! " });
        }
        const passwordMatch = await bcrypt.compare(password,user.password);
        if(passwordMatch){
            const token = createToken(user._id);
            return res.json({success:true,token});
        }
        res.json({success:false,message:"Invalid Credentials"});

    } catch (error) {
        console.log("Error Logging user _userController.js : " + error);
        res.json({ success: false, message: error.message })

    }
}



// Controller for Admin Login
const adminLogin = async (req,res) => {
  try {
    const { email, password } = req.body;

    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      const token = JWT.sign(
        { role: "admin", email },   // payload contains role & email
        process.env.JWT_SECRET_KEY,
        { expiresIn: "7d" }        // optional: token expiry
      );
      return res.json({ success:true, token });
    }

    return res.json({ success:false, message:"Invalid Credentials!" });
  } catch (error){ 
    console.log("Error Logging Admin _userController.js : " + error);
    res.json({ success: false, message: error.message });
  }
};



export {loginUser,registerUser,adminLogin}