// app/post/[id]/page.tsx
import { db } from "@/app/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { notFound } from "next/navigation";
import LikeCommentActions from "@/app/components/LikeCommentActions";
import PostOwnerControls from "@/app/components/PostOwnerControls";
import CommentSection from "@/app/components/CommentSection";

interface PostPageProps {
  params: { id: string };
}

interface Post {
  id: string;
  title: string;
  authorName?: string;
  authorId?: string;
  content: string;
  createdAt: string | null;
  updatedAt: string | null;
}

async function getPost(id: string) {
  const ref = doc(db, "posts", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  const data = snap.data() as {
    title: string;
    authorName?: string;
    authorId?: string;
    content: string;
    createdAt?: { toDate: () => Date };
    updatedAt?: { toDate: () => Date };
  };

  return {
    id: snap.id,
    ...data,
    createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : null,
    updatedAt: data.updatedAt ? data.updatedAt.toDate().toISOString() : null,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPost(params.id);
  if (!post) return notFound();

  const date = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <main className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Post Card */}
        <article className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          {/* Post Header */}
          <div className="p-6 pb-4">
            <h1 className="text-2xl font-bold text-slate-800 mb-2">
              {post.title}
            </h1>
            <div className="flex items-center gap-2 text-slate-500 mb-4">
              <span className="text-sm">
                By {post.authorName || "Anonymous"}
              </span>
              <span className="text-slate-300">•</span>
              <time className="text-sm">{date}</time>
            </div>

            {/* Post Content */}
            <div
              className="prose prose-sm max-w-none text-slate-700 mb-6"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>

          {/* Action Bar */}
          <div className="px-6 py-3 bg-slate-50 border-t border-slate-100">
            <PostOwnerControls post={post} />
          </div>
        </article>

        {/* Like/Comment Actions */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-slate-200 p-4">
          <LikeCommentActions postId={post.id} />
        </div>

        {/* Comments Section */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">Comments</h3>
          </div>
          <div className="p-4">
            <CommentSection postId={post.id} />
          </div>
        </div>
      </div>
    </main>
  );
}
