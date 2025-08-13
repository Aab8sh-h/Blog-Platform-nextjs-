"use client";

import { useState, useEffect } from "react";
import { auth, db } from "@/lib/firebase";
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
  const [showLoginModal, setShowLoginModal] = useState(false);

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
    if (!user) {
      setShowLoginModal(true);
      return;
    }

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
    <>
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
            className="px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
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

      {/* Login Required Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm border border-slate-200">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">
                Login Required
              </h3>
              <p className="text-slate-600 mb-6">
                You need to be logged in to comment on this post.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowLoginModal(false)}
                  className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors duration-200"
                >
                  Close
                </button>
                <button
                  onClick={() => (window.location.href = "/login")}
                  className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
                >
                  Go to Login
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
