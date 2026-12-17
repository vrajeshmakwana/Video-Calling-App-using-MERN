import jwt from "jsonwebtoken"
import User from "../models/User.js"

export const protectRoute = async(req,res,next) =>{
    try {
        const token =  req.cookies.jwt;

        if (!token) {
            return res.status(401).json({message: "Unauthorized- No token Provided"});
        }
        const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
        console.log(decode);
        
        if (!decode) {
            return res.status(401).json({message: "Invalid Token"})
        }

        const user = await User.findById(decode.userId).select("-password");
        if (!user) {
            return res.status(401).json({message: "User not found"})
        }
        
        req.user = user;
        next()

    } catch (error) {
        console.log("Error in protectRoute middleware",error);
        res.status(500).json({message: "Something Went Wrong!" })
        
    }
}