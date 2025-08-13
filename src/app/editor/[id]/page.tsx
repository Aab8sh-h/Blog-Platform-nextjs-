"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { auth, db } from "@/app/lib/firebase";
import Placeholder from "@tiptap/extension-placeholder";
import EditorToolbar from "@/app/components/EditorToolbar";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState("");
  const [contentError, setContentError] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: false,
        orderedList: false,
      }),
      OrderedList,
      BulletList,
      Placeholder.configure({
        placeholder: "Write your blog here...",
        showOnlyWhenEditable: true,
        emptyEditorClass:
          "is-editor-empty before:content-[attr(data-placeholder)] before:text-slate-400 before:float-left before:h-0 before:pointer-events-none",
      }),
    ],
    content: "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-slate max-w-none p-5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 min-h-[300px] focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md",
        "data-placeholder": "Write your blog here...",
      },
    },
    onUpdate: ({ editor }) => {
      if (editor.getText().trim().length > 0) {
        setContentError("");
      }
    },
  });

  useEffect(() => {
    if (id !== "new" && editor) {
      const fetchPost = async () => {
        const docRef = doc(db, "posts", id);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          setTitle(data.title || "");
          editor.commands.setContent(data.content || "");
        }
      };
      fetchPost();
    }
  }, [id, editor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return alert("You must be logged in");

    const plainText = editor?.getText().trim() || "";
    let hasError = false;

    if (!title.trim()) {
      setTitleError("Title is required");
      hasError = true;
    }
    if (!plainText) {
      setContentError("Content is required");
      hasError = true;
    }
    if (hasError) return;

    const htmlContent = editor?.getHTML() || "";
    setIsSubmitting(true);

    try {
      if (id === "new") {
        await addDoc(collection(db, "posts"), {
          title,
          content: htmlContent,
          authorId: user.uid,
          authorName: user.displayName || "Anonymous",
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, "posts", id), {
          title,
          content: htmlContent,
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

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-3xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-slate-200">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">
          {id === "new" ? "Create New Post" : "Edit Post"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="text"
              placeholder="Post Title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setTitleError("");
              }}
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${
                titleError
                  ? "border-red-500"
                  : "border-slate-200 focus:ring-pink-400"
              }`}
            />
            {titleError && (
              <p className="mt-1 text-sm text-red-500">{titleError}</p>
            )}
          </div>

          {isMounted && editor && (
            <div className="space-y-2">
              <EditorToolbar editor={editor} />
              <EditorContent
                editor={editor}
                className={`rounded-lg ${
                  contentError ? "border border-red-500" : ""
                }`}
              />
              {contentError && (
                <p className="text-sm text-red-500">{contentError}</p>
              )}
            </div>
          )}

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
              Your post was successfully saved.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
