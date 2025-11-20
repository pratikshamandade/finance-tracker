import React, { useState, useEffect } from "react";
import { updateExpense } from "../api";

export default function EditExpense({ expense, onClose, onUpdated }) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (expense) {
      setAmount(expense.amount);
      setCategory(expense.category);
      setNote(expense.note);
    }
  }, [expense]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    await updateExpense(expense.id, {
      amount,
      category,
      note,
    });

    onUpdated(); // reload list in parent
    onClose(); // close modal
  };

  return (
    <div style={{ padding: "20px", border: "1px solid black" }}>
      <h3>Edit Expense</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <br />

        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <br />

        <input
          type="text"
          placeholder="Note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <br />

        <button type="submit">Update</button>
        <button onClick={onClose}>Cancel</button>
      </form>
    </div>
  );
}
