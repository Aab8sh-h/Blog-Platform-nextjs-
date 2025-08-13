"use client";

import { useState, useEffect } from "react";
import { auth, db } from "@/app/lib/firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

export default function CommentSection({ postId }: { postId: string }) {
  const [comments, setComments] = useState<any[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    const q = query(
      collection(db, "posts", postId, "comments"),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return alert("You must be logged in to comment");

    if (!text.trim()) return;

    await addDoc(collection(db, "posts", postId, "comments"), {
      authorId: user.uid,
      authorName: user.displayName || "Anonymous",
      text: text.trim(),
      createdAt: serverTimestamp(),
    });

    setText("");
  };

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-3">Comments</h3>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring focus:ring-sky-400"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-sky-500 text-white rounded-lg"
        >
          Post
        </button>
      </form>

      <div className="space-y-3">
        {comments.map((c) => (
          <div key={c.id} className="border p-2 rounded-lg bg-gray-50">
            <div className="font-semibold">{c.authorName}</div>
            <div>{c.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
