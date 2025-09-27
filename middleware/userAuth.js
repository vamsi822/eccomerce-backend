import JWT from 'jsonwebtoken';

const userAuth = async (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) {
      return res.json({ success: false, message: "User Not Authorized!" });
    }

    const token_decode = JWT.verify(token, process.env.JWT_SECRET_KEY);

    if (token_decode.role === "admin") {
      req.isAdmin = true;   // mark admin
    } else {
      req.isAdmin = false;
      // Ensure the user ID is present and FORCE req.body.userId to be the token's ID (ObjectId).
      if (token_decode.id) {
          req.body.userId = token_decode.id;  // only users have ObjectId
      } else {
          // Handle case where user token is missing an ID 
          return res.json({ success: false, message: "Invalid user token structure: Missing ID." });
      }
    }

    next();
  } catch (error) {
    console.log("Error Authorizing User _UserAuth.js", error);
    res.json({ success: false, message: error.message });
  }
};

export default userAuth;
