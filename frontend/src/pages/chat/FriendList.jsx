import UserRequests from "../../components/chat/UserRequests";
import UserList from "../../components/chat/UserList";

const FriendList = () => {
  return (
    <div className="flex p-4 flex-col min-h-screen">
      <UserRequests />
      <UserList />
    </div>
  );
};

export default FriendList;
