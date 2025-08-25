"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import JoditEditor from "jodit-react";

export default function EditorPage() {
  const TITLE_MIN = 5;
  const TITLE_MAX = 120;
  const CONTENT_MIN = 50;
  const CONTENT_MAX = 1000;

  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const editor = useRef(null);

  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState("");
  const [content, setContent] = useState("");
  const [contentError, setContentError] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [titleCount, setTitleCount] = useState(0);
  const [contentCount, setContentCount] = useState(0);

  const titleLen = title.trim().length;
  const titleTooShort = titleLen < TITLE_MIN;
  const titleTooLong = titleLen > TITLE_MAX;
  const contentTooShort = contentCount < CONTENT_MIN;
  const contentTooLong = contentCount > CONTENT_MAX;

  const formInvalid =
    titleTooShort ||
    titleTooLong ||
    contentTooShort ||
    contentTooLong ||
    isSubmitting;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Fetch post if editing
  useEffect(() => {
    if (id !== "new") {
      const fetchPost = async () => {
        const docRef = doc(db, "posts", id);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          const nextTitle = data.title || "";
          setTitle(nextTitle);
          setTitleCount(nextTitle.trim().length);

          const html = data.content || "";
          setContent(html);

          const plain = html.replace(/<[^>]+>/g, "").trim();
          setContentCount(plain.length);
        }
      };
      fetchPost();
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return alert("You must be logged in");

    const plainText = content.replace(/<[^>]+>/g, "").trim(); // strip HTML
    let hasError = false;

    // Title validation
    if (!title.trim()) {
      setTitleError("Title is required");
      hasError = true;
    } else if (
      title.trim().length < TITLE_MIN ||
      title.trim().length > TITLE_MAX
    ) {
      setTitleError(
        `Title must be between ${TITLE_MIN} and ${TITLE_MAX} characters.`
      );
      hasError = true;
    } else {
      setTitleError("");
    }

    // Content validation
    if (!plainText) {
      setContentError("Content is required");
      hasError = true;
    } else if (
      plainText.length < CONTENT_MIN ||
      plainText.length > CONTENT_MAX
    ) {
      setContentError(
        `Content must be between ${CONTENT_MIN} and ${CONTENT_MAX} characters.`
      );
      hasError = true;
    } else {
      setContentError("");
    }

    if (hasError) return;

    setIsSubmitting(true);

    try {
      if (id === "new") {
        await addDoc(collection(db, "posts"), {
          title,
          content,
          authorId: user.uid,
          authorName: user.displayName || "Anonymous",
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, "posts", id), {
          title,
          content,
          updatedAt: serverTimestamp(),
        });
      }
      setShowModal(true);
    } catch (error) {
      console.error("Error saving post:", error);
      alert("Failed to save post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const joditConfig = {
    readonly: false,
    height: 400,
    toolbarAdaptive: false,
    showCharsCounter: false,
    showWordsCounter: false,
    placeholder: "Write your blog here...",
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-3xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-slate-200">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">
          {id === "new" ? "Create New Post" : "Edit Post"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Input */}
          <div>
            <input
              type="text"
              placeholder="Post Title"
              value={title}
              onChange={(e) => {
                const raw = e.target.value;
                const v = raw.slice(0, TITLE_MAX);
                setTitle(v);
                setTitleCount(v.trim().length);

                if (
                  v.trim().length >= TITLE_MIN &&
                  v.trim().length <= TITLE_MAX
                ) {
                  setTitleError("");
                }
              }}
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${
                titleError
                  ? "border-red-500"
                  : "border-slate-200 focus:ring-pink-400"
              }`}
            />
            {titleError && (
              <p className="text-red-500 text-sm mt-1">{titleError}</p>
            )}
            <div className="mt-1 text-xs text-slate-500 flex justify-end">
              <span>{titleCount}</span>
            </div>
          </div>

          {/* Jodit Editor */}
          {isMounted && (
            <div className="space-y-2">
              <JoditEditor
                ref={editor}
                value={content}
                config={{
                  height: 400,
                  readonly: false,
                  toolbarAdaptive: false,
                  toolbarSticky: false,
                  buttons: [
                    "bold",
                    "italic",
                    "underline",
                    "|",
                    "ul",
                    "ol",
                    "|",
                    "link",
                    "strikethrough",
                    "superscript",
                    "subscript",
                    "copy",
                    "cut",
                    "paste",
                  ],
                }}
                onBlur={(newContent) => {
                  setContent(newContent);
                  const plain = newContent.replace(/<[^>]+>/g, "").trim();
                  setContentCount(plain.length);
                  if (plain.length > 0) {
                    setContentError("");
                  }
                }}
              />
              {contentError && (
                <p className="text-red-500 text-sm mt-1">{contentError}</p>
              )}
              <div className="text-xs text-slate-500 flex justify-end">
                <span>{contentCount}</span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white font-medium rounded-lg transition-colors"
            >
              {isSubmitting
                ? "Publishing..."
                : id === "new"
                ? "Publish Post"
                : "Update Post"}
            </button>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl text-center max-w-sm w-full shadow-lg relative">
            <button
              onClick={() => {
                setShowModal(false);
                router.push("/");
              }}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✖
            </button>
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-emerald-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              Post Published!
            </h3>
            <p className="text-slate-600 mb-4">
              Your post was successfully published.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
