import {StreamChat} from "stream-chat"
import "dotenv/config.js"

const apiKey = process.env.STREAM_API_KEY
const secretKey = process.env.STREAM_SECRET_KEY

if (!apiKey || !secretKey) {
    console.error("Stream API key or Secret Key is missing");
        
}

const streamClient = StreamChat.getInstance(apiKey,secretKey)

export const upsertStreamUser = async (userData) =>{
    try {
        await streamClient.upsertUsers([userData])
        return userData;
    } catch (error) {
        console.error("Error creating Stream user:",error);
        
    }
}
 
export const generateStreamToken = (userId) => {
    try {
        // ensure user ID is a string
        const userIdStr = userId.toString();
        return streamClient.createToken(userIdStr)

    } catch (error) {
        console.error("Error generating Stream Token:",error);
        
    }
};