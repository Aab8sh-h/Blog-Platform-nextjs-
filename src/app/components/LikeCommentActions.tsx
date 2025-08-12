"use client";

import { useState, useEffect } from "react";
import { db, auth } from "@/app/lib/firebase";
import {
  doc,
  collection,
  query,
  updateDoc,
  arrayUnion,
  arrayRemove,
  onSnapshot,
} from "firebase/firestore";

export default function LikeCommentActions({ postId }: { postId: string }) {
  const [likes, setLikes] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [user, setUser] = useState(auth.currentUser);

  // Listen for auth state changes to get the user object reactively
  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    if (!postId) return;

    const postRef = doc(db, "posts", postId);

    // Listen to likes in the post document
    const unsubscribePost = onSnapshot(postRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setLikes(data.likes?.length || 0);
        setHasLiked(user ? data.likes?.includes(user.uid) : false);
      }
    });

    // Listen to comments subcollection for comment count
    const commentsRef = collection(db, "posts", postId, "comments");
    const commentsQuery = query(commentsRef);
    const unsubscribeComments = onSnapshot(commentsQuery, (snapshot) => {
      setCommentsCount(snapshot.size);
    });

    return () => {
      unsubscribePost();
      unsubscribeComments();
    };
  }, [postId, user]);

  const toggleLike = async () => {
    if (!user) return alert("Login to like posts");
    const postRef = doc(db, "posts", postId);
    await updateDoc(postRef, {
      likes: hasLiked ? arrayRemove(user.uid) : arrayUnion(user.uid),
    });
  };

  return (
    <div className="flex items-center gap-6 text-gray-700">
      <button
        onClick={toggleLike}
        className={`px-3 py-1 rounded-lg ${
          hasLiked
            ? "bg-pink-500 text-white hover:bg-pink-600"
            : "bg-gray-200 hover:bg-gray-300"
        }`}
      >
        ❤️ {likes}
      </button>
      <div className="px-3 py-1 rounded-lg bg-gray-200">💬 {commentsCount}</div>
    </div>
  );
}
