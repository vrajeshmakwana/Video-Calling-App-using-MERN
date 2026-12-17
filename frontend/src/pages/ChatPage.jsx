import React, { useCallback, useEffect, useState } from 'react'
import { replace, useNavigate, useParams} from "react-router"
import useAuthUser from "../hooks/useAuthUser.js"
import { getStreamToken } from '../lib/api'
import { useQuery } from '@tanstack/react-query'
import {toast} from "react-hot-toast"


import { Chat, Channel,ChannelHeader, MessageInput, MessageList, Window, Thread, ChannelList } from "stream-chat-react";
import { StreamChat } from 'stream-chat'
import ChatLoader from '../components/ChatLoader.jsx'
import CallButton from '../components/CallButton.jsx'
import CustomTypingIndicator from '../components/CustomTypingIndicator.jsx'



const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;


const ChatPage = () => {
  const {id:targetUserId} = useParams();
  const [chatClient,setChatClient] = useState(null);
  const [channel,setChannel] = useState(null);
  const [loading,setLoading] = useState(true);
  const { authUser } = useAuthUser();
  const navigate = useNavigate();


  const { data:tokenData } = useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser // this will run only when auth User is available
  });

 const handleVideoCall = () =>{
    if (channel) {
      const callUrl = `${window.location.origin}/call/${channel.id}`;
      channel.sendMessage({
        text: `I've started a video call. Join me here: ${callUrl}`
      })
      toast.success("Video call link send successfully")
    }
  }


  useEffect(() =>{
    const initChat = async() =>{
      if(!tokenData?.token || !authUser) return;
      const theme = localStorage.getItem("streamify-theme")

      try {
        console.log("Intializing stream chat client...");
        const client = StreamChat.getInstance(STREAM_API_KEY);
        await client.connectUser({
          id:authUser._id,
          name: authUser.fullName,
          image: authUser.profilePic,
        },tokenData.token);

        // create a channel 
        const channelId = [authUser._id,targetUserId].sort().join("-")

        const currChannel = client.channel("messaging",channelId,{
          members: [authUser._id, targetUserId],
        });

        await currChannel.watch();
        setChatClient(client);
        setChannel(currChannel)
        
      } catch (error) {
        console.error("Error in initializing chat:- ",error);
        toast.error("Could not connect to chat. Please try again.") 
      }finally{
        setLoading(false)
      }
    };
    initChat();
  },[tokenData,authUser,targetUserId])

  if(loading || !chatClient || !channel) return <ChatLoader />;


  
  return (
      <div className="h-[93vh]">
      <Chat client={chatClient}>
        <ChannelList/>
        <Channel channel={channel} TypingIndicator={CustomTypingIndicator}>
          <div className="w-full relative">
            <CallButton handleVideoCall={handleVideoCall} />
            <Window>
              <ChannelHeader />
              <MessageList />
              <MessageInput focus />
            </Window>
          </div>
          <Thread />
        </Channel>
      </Chat>
    </div>
  )
}

export default ChatPage
