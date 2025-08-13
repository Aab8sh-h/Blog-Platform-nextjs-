"use client";

import { useState, useEffect } from "react";
import { db, auth } from "@/lib/firebase";
import {
  doc,
  collection,
  query,
  updateDoc,
  arrayUnion,
  arrayRemove,
  onSnapshot,
} from "firebase/firestore";
import { FaHeart, FaRegHeart, FaCommentDots } from "react-icons/fa";
import AuthRequiredModal from "@/components/AuthRequiredModal";

export default function LikeCommentActions({ postId }: { postId: string }) {
  const [likes, setLikes] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [user, setUser] = useState(auth.currentUser);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    if (!postId) return;

    const postRef = doc(db, "posts", postId);

    const unsubscribePost = onSnapshot(postRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setLikes(data.likes?.length || 0);
        setHasLiked(user ? data.likes?.includes(user.uid) : false);
      }
    });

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
    if (!user) return setShowModal(true);
    const postRef = doc(db, "posts", postId);
    await updateDoc(postRef, {
      likes: hasLiked ? arrayRemove(user.uid) : arrayUnion(user.uid),
    });
  };

  return (
    <>
      <div className="flex items-center gap-4">
        {/* Like Button */}
        <button
          onClick={toggleLike}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full shadow-sm transition-all duration-200 ${
            hasLiked
              ? "bg-pink-100 text-pink-600 hover:bg-pink-200"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          {hasLiked ? <FaHeart className="text-pink-500" /> : <FaRegHeart />}
          <span className="font-medium">{likes}</span>
        </button>

        {/* Comments Display */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 shadow-sm">
          <FaCommentDots className="text-gray-500" />
          <span className="font-medium">{commentsCount}</span>
        </div>
      </div>

      {/* Modal */}
      <AuthRequiredModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
}
