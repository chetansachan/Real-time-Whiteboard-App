import { useEffect, useRef } from "react";
import { LogIn, LogOut, MessageSquare, Send, Users } from "lucide-react";

/**
 * Right-side room + chat panel. The host page owns the actual state
 * (board.chat, board.room, chatText) and hands down handlers.
 *
 * Participants and chat lines come from the hub over the websocket:
 * the count is everyone connected right now, and the chat only holds
 * messages sent since this tab joined.
 */
export default function CollabPanel({
  room,
  chat,
  isOpen,
  isConnected = true,
  roomForm,
  setRoomForm,
  onJoin,
  onLeave,
  chatText,
  setChatText,
  onSendChat
}) {
  // Keep the newest line in view: the panel is short, so a busy room
  // would otherwise hide the message that just arrived below the fold.
  const logRef = useRef(null);
  const messageCount = chat.length;
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messageCount]);

  if (!isOpen) return null;

  // While the websocket is still connecting the server list is empty, but
  // whoever is looking at a joined board is in the room by definition.
  const listed = room?.participants || [];
  const participants = listed.length > 0 ? listed : room?.isJoined && room?.userName ? [room.userName] : [];
  const editorLabel = participants.length === 1 ? "editor" : "editors";

  return (
    <aside className="collab-panel">
      {room?.isJoined ? (
        <>
          <div className="participants-card">
            <div>
              <Users size={18} />
              <strong>
                {participants.length} {editorLabel}
              </strong>
            </div>
            <button className="leave-room" type="button" onClick={onLeave}>
              <LogOut size={16} />
              <span>Leave</span>
            </button>
          </div>
          {participants.length > 0 ? (
            <div className="participant-list" aria-label="Editors in this board">
              {participants.map((name) => (
                <span
                  key={name}
                  className={name === room.userName ? "participant me" : "participant"}
                >
                  {name}
                </span>
              ))}
            </div>
          ) : null}
          <div className="chat-log" aria-live="polite" ref={logRef}>
            {chat.length === 0 ? (
              <div className="empty-chat">
                {isConnected ? "No messages yet." : "Connecting to the room…"}
              </div>
            ) : (
              chat.slice(-30).map((message) =>
                message.system ? (
                  <div key={message.id} className="chat-system">
                    {message.text}
                  </div>
                ) : (
                  <div
                    key={message.id}
                    className={message.author === room.userName ? "chat-bubble mine" : "chat-bubble"}
                  >
                    <strong>{message.author}</strong>
                    <span>{message.text}</span>
                    {message.time ? <time>{message.time}</time> : null}
                  </div>
                )
              )
            )}
          </div>
        </>
      ) : (
        <form className="room-card" onSubmit={onJoin}>
          <div className="room-heading">
            <LogIn size={18} />
            <strong>Join this board</strong>
          </div>
          <p className="room-hint">Enter your name so the others can see who joined.</p>
          <input
            value={roomForm.userName}
            onChange={(e) => setRoomForm({ userName: e.target.value })}
            placeholder="Your name"
            aria-label="Your name"
            autoFocus
          />
          <button type="submit">Join board</button>
        </form>
      )}
      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          onSendChat(chatText);
        }}
      >
        <MessageSquare size={18} />
        <input
          value={chatText}
          onChange={(e) => setChatText(e.target.value)}
          placeholder={room?.isJoined ? "Type here" : "Join board to chat"}
          aria-label="Chat message"
          disabled={!room?.isJoined}
        />
        <button type="submit" aria-label="Send chat" disabled={!room?.isJoined}>
          <Send size={17} />
        </button>
      </form>
    </aside>
  );
}