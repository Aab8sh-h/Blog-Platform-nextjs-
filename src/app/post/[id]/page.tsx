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
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* Post Header */}
        <header className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-slate-800 leading-tight mb-3">
            {post.title}
          </h1>
          <div className="flex justify-center items-center gap-3 text-slate-500">
            <span className="text-sm">✍ {post.authorName || "Anonymous"}</span>
            <span className="text-slate-300">•</span>
            <time className="text-sm">{date}</time>
          </div>
        </header>

        {/* Post Content */}
        <article className="bg-white rounded-xl shadow-lg border border-slate-200 p-8 prose prose-lg max-w-none prose-slate">
          <div dangerouslySetInnerHTML={{ __html: post.content }} />
        </article>

        {/* Post Controls */}
        <div className="mt-6 flex justify-between items-center bg-white rounded-lg border border-slate-200 shadow-sm p-4">
          <PostOwnerControls post={post} />
          <LikeCommentActions postId={post.id} />
        </div>

        {/* Comments Section */}
        <section className="mt-8 bg-white rounded-xl shadow-md border border-slate-200">
          <div className="p-5 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800">
              💬 Comments
            </h3>
          </div>
          <div className="p-5">
            <CommentSection postId={post.id} />
          </div>
        </section>
      </div>
    </main>
  );
}
