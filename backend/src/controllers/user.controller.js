import FriendRequest from "../models/FriendRequest.js";
import User from "../models/User.js"

export async function getRecommendedUsers(req,res) {

    try {
        
    
    const currentUserId = req.user._id
    const currentUser = req.user;

    const recommendedUsers =  await User.find({
        $and: [
            {_id: {$ne: currentUserId}}, // exclude current user 
            {_id: {$nin: currentUser.friends}}, // exclude it's friends
            { isOnboarded: true} // only onboarded users


        ]
    });
    return res.status(200).json(recommendedUsers)
    } catch (error) {
      console.error("Error in getRecommendedUsers controller",error.message);
      return res.status(500).json({message: "Internal Server Error"})
        
    }
}

export async function getMyFriends(req,res){
        try {
        const user = await User.findById(req.user._id)
        .select("friends")
        .populate("friends","fullName profilePic nativeLanguage learningLanguage")
        return res.status(200).json(user.friends)
    } catch (error) {
        console.error("Error in getMyFriends controller",error.message);
        return res.status(500).json({ message: "Internal Server Error"})
        
    }
}

export async function sendFriendRequest(req,res){
    try {
        const myId = req.user.id
        const {id:recipientId} = req.params;
        // prevent sending the friend request to myself
        if (myId.toString() === recipientId.toString()) {
            return res.status(400).json({message:"Friend Request cannot be send"})
        }

        const recipient = await User.findById(recipientId);
        if (!recipient) {
            return res.status(400).json({message: "Friend Not Found"})
        }

        // check if user is already friend with the requested recipient
        if (recipient.friends.includes(myId)) {
            return res.status(400).json({message: "You Both are already Friends"})
            
        }

        // check if a friend request already exists
        const existingRequest = await FriendRequest.findOne({
            $or:[
                {sender:myId,recipient:recipientId},
                {sender:recipientId,recipient:myId}
            ],
        })

        
        if (existingRequest) {
            return res.status(400).json({"message":"Your Friend Request is already being sent"})
        }

        const friendRequest = await FriendRequest.create({
            sender:myId,
            recipient:recipientId,
        });
        return res.status(201).json(friendRequest)


        

 
    } catch (error) {
        console.error("Error in Friend Request Controller",error.message);
        return res.status(500).json({message: "Internal Server Error"})
    }
}


export async function acceptFriendRequest(req,res){
    try {
        const {id:requestId} = req.params;
        const friendRequest = await FriendRequest.findById(requestId);

        if (!friendRequest) {
            return res.status(404).json({message:"Friend Request Not Found"});
        }
        // Verify the current user is the recipient
        if (friendRequest.recipient.toString() !== req.user._id.toString()) {
            return res.status(403).json({message: "You are not authorized to accept this request"})
        }
        friendRequest.status = "accepted";
        await friendRequest.save();

        // add each user to the other's friends array
        await User.findByIdAndUpdate(friendRequest.sender,{
            $addToSet: {friends: friendRequest.recipient},
        });

        await User.findByIdAndUpdate(friendRequest.recipient,{
            $addToSet: {friends: friendRequest.sender},
        });

        return res.status(200).json({message: "Friend Request Accepted"})

        
    } catch (error) {
        console.error("Error in Accept Friend Request Controller",error.message);
        return res.status(500).json({message: "Internal Server Error"})

        
    }
}

export async function getFriendRequest(req,res){
    try {
        // Fetching Sended Friend Request by others
        const IncomingRequest = await FriendRequest.find({
            recipient: req.user._id,
            status:"pending"
        }).populate("sender", "fullName profilePic nativeLanguage learningLanguage");
        
        // Displaying Accepted Friend Request by others
        const acceptedRequest = await FriendRequest.find({
            sender: req.user._id,
            status:"accepted"
        }).populate("recipient","fullName profilePic")

        return res.status(200).json({IncomingRequest,acceptedRequest});

    } catch (error) {
        console.error("Error in Get Friend Request:",error.message);
        return res.status(500).json({message: "Internal Server Error"})
        
    }
}

export async function getOutgoingFriendRequest(req,res){
    try {
        const outgoingRequest = await FriendRequest.find({
            sender:req.user._id,
            status:"pending",
        }).populate("recipient", "fullName profilePic nativeLanguage learningLanguage");
        
        return res.status(200).json({outgoingRequest})
    } catch (error) {
        console.error("Error in getOutgoingFriendRequest Controller:",error.message);
        return res.status(500).json("Internal Server Error")
        
    }
}