import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import CollabPanel from "./CollabPanel.jsx";

// The panel used to show "0 editors" while the websocket was still
// connecting, because the participant list starts empty on every load.
const baseProps = {
  chat: [],
  isOpen: true,
  roomForm: { userName: "" },
  setRoomForm: vi.fn(),
  onJoin: vi.fn(),
  onLeave: vi.fn(),
  chatText: "",
  setChatText: vi.fn(),
  onSendChat: vi.fn()
};

const joinedRoom = { isJoined: true, userName: "Cara", participants: [] };

describe("CollabPanel", () => {
  it("counts the person looking at a joined board before the server answers", () => {
    render(<CollabPanel {...baseProps} room={joinedRoom} isConnected={false} />);
    expect(screen.getByText("1 editor")).toBeTruthy();
    expect(screen.getByText("Cara")).toBeTruthy();
    expect(screen.getByText("Connecting to the room…")).toBeTruthy();
  });

  it("shows the count and names the server reported", () => {
    render(<CollabPanel {...baseProps} room={{ ...joinedRoom, participants: ["Alice", "Cara"] }} />);
    expect(screen.getByText("2 editors")).toBeTruthy();
    expect(screen.getByText("Alice")).toBeTruthy();
    expect(screen.getByText("Cara")).toBeTruthy();
    expect(screen.getByText("No messages yet.")).toBeTruthy();
  });

  it("renders each message with its author, text and timestamp", () => {
    render(
      <CollabPanel
        {...baseProps}
        room={joinedRoom}
        chat={[{ id: "m1", author: "Alice", text: "hello there", time: "10:30" }]}
      />
    );
    expect(screen.getByText("Alice")).toBeTruthy();
    expect(screen.getByText("hello there")).toBeTruthy();
    expect(screen.getByText("10:30")).toBeTruthy();
  });

  it("asks a guest for a name instead of showing a bogus editor count", () => {
    render(<CollabPanel {...baseProps} room={{ isJoined: false, userName: "", participants: [] }} />);
    expect(screen.getByText("Join this board")).toBeTruthy();
    expect(screen.queryByText(/editor/)).toBeNull();
    expect(screen.getByLabelText("Chat message").disabled).toBe(true);
  });
});