import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Modal from "./Modal.jsx";

// Mirrors how Dashboard wires its dialogs: `onClose` is an inline arrow, so it
// gets a fresh identity on every render triggered by typing in the field.
function NamingHarness({ onEscape } = {}) {
  const [open, setOpen] = useState(true);
  const [title, setTitle] = useState("");
  return (
    <Modal
      open={open}
      onClose={() => {
        onEscape?.();
        setOpen(false);
      }}
      title="Create new board"
      footer={<button type="button">Create</button>}
    >
      <form>
        <label htmlFor="board-title">Board Title</label>
        <input id="board-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
      </form>
    </Modal>
  );
}

describe("Modal", () => {
  it("keeps focus in the input while the user types continuously", () => {
    render(<NamingHarness />);
    const input = screen.getByLabelText("Board Title");

    // The text field, not the close button, gets focus when the dialog opens.
    expect(document.activeElement).toBe(input);

    ["N", "Ne", "New", "New ", "New b", "New bo", "New boa"].forEach((value) => {
      fireEvent.change(input, { target: { value } });
      expect(document.activeElement).toBe(input);
    });

    expect(input.value).toBe("New boa");
  });

  it("still closes on Escape using the latest onClose handler", () => {
    const onEscape = vi.fn();
    render(<NamingHarness onEscape={onEscape} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onEscape).toHaveBeenCalledTimes(1);
  });
});
