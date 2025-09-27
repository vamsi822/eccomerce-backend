import userModel from "../models/userModel.js";

// Add to Cart
const addToCart = async (req, res) => {
  try {
    if (req.isAdmin) {
      return res.status(403).json({ success: false, message: "Admins cannot access cart APIs" });
    }

    // FIX: Only destructure client-provided data (itemId, size).
    // Use the userId GUARANTEED by the userAuth middleware.
    const { itemId, size } = req.body;
    const userId = req.body.userId; 

    // Mongoose query uses the correct userId (ObjectId) from the middleware
    const userData = await userModel.findById(userId);

    if (!userData) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const cartData = userData.cartData || {};
    if (cartData[itemId]) {
      if (cartData[itemId][size]) {
        cartData[itemId][size] += 1;
      } else {
        cartData[itemId][size] = 1;
      }
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }

    await userModel.findByIdAndUpdate(userId, { cartData });

    res.json({ success: true, message: "Product Added to Cart!" });
  } catch (error) {
    console.log("Error Adding to Cart _CartController.js:", error);
    // Added a check to provide a more descriptive error for CastError
    if (error.kind === 'ObjectId') {
        return res.json({ success: false, message: "Authorization Error: Invalid User ID format detected." });
    }
    res.json({ success: false, message: error.message });
  }
};

// Get Cart
const getUserCart = async (req, res) => {
  try {
    if (req.isAdmin) {
      return res.status(403).json({ success: false, message: "Admins cannot access cart APIs" });
    }

    // FIX: Explicitly use the userId GUARANTEED by the userAuth middleware.
    const userId = req.body.userId;
    const userData = await userModel.findById(userId);

    if (!userData) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const cartData = userData.cartData || {};
    res.json({ success: true, cartData });
  } catch (error) {
    console.log("Error Retrieving from Cart _CartController.js:", error);
    if (error.kind === 'ObjectId') {
        return res.json({ success: false, message: "Authorization Error: Invalid User ID format detected." });
    }
    res.json({ success: false, message: error.message });
  }
};

// Update Cart
const updateUserCart = async (req, res) => {
  try {
    if (req.isAdmin) {
      return res.status(403).json({ success: false, message: "Admins cannot access cart APIs" });
    }

    // FIX: Only destructure client-provided data. Use the userId GUARANTEED by the userAuth middleware.
    const { itemId, size, quantity } = req.body;
    const userId = req.body.userId;
    
    const userData = await userModel.findById(userId);

    if (!userData) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const cartData = userData.cartData || {};
    if (!cartData[itemId]) {
      cartData[itemId] = {};
    }

    cartData[itemId][size] = quantity;

    await userModel.findByIdAndUpdate(userId, { cartData });

    res.json({ success: true, message: "Product Updated in Cart!" });
  } catch (error) {
    console.log("Error Updating Cart _CartController.js:", error);
    if (error.kind === 'ObjectId') {
        return res.json({ success: false, message: "Authorization Error: Invalid User ID format detected." });
    }
    res.json({ success: false, message: error.message });
  }
};

export { addToCart, getUserCart, updateUserCart };
