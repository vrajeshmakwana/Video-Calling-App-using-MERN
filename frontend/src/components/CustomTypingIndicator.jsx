import {
  useTypingContext,
  useChatContext,
  useChannelStateContext,
  Avatar,
} from "stream-chat-react";

const CustomTypingIndicator = ({ threadList }) => {
  const { typing = {} } = useTypingContext();
  const { client } = useChatContext();
  const { thread } = useChannelStateContext();

  const typingUsers = Object.values(typing).filter(({ user, parent_id }) => {
    if (user?.id === client.user?.id) return false;

    if (threadList) return parent_id === thread?.id;

    return !parent_id;
  });

  if (!typingUsers.length) return null;

  return (
    <div className="custom-typing-indicator">
      {typingUsers.map(({ user }) => (
        <Avatar
          key={user.id}
          image={user.image}
          name={user.name}
          size={32}
        />
      ))}

      <div className="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
};
export default  CustomTypingIndicator;