import { db } from "@/app/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { notFound } from "next/navigation";
import LikeCommentActions from "@/app/components/LikeCommentActions";
import PostOwnerControls from "@/app/components/PostOwnerControls";
import CommentSection from "@/app/components/CommentSection";

interface PostPageProps {
  params: Promise<{ id: string }>; // Make params async
}

async function getPost(id: string) {
  const ref = doc(db, "posts", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  const data = snap.data() as any;

  return {
    id: snap.id,
    ...data,
    createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : null,
    updatedAt: data.updatedAt ? data.updatedAt.toDate().toISOString() : null,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params; // ✅ Await params before using
  const post = await getPost(id);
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
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-8">
        <div>
          <header className="mb-8">
            <h1 className="text-4xl font-extrabold text-slate-800 leading-tight mb-3">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-slate-500">
              <span className="text-sm">
                ✍ {post.authorName || "Anonymous"}
              </span>
              <span className="text-slate-300">•</span>
              <time className="text-sm">{date}</time>
            </div>
          </header>

          <article className="bg-white rounded-xl shadow-lg border border-slate-200 p-8 prose prose-lg max-w-none prose-slate">
            <div
              className="post-content"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>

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

        <aside className="space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-md border border-slate-200">
            <LikeCommentActions postId={post.id} />
          </div>
          <div className="bg-white p-4 rounded-xl shadow-md border border-slate-200">
            <PostOwnerControls post={post} />
          </div>
        </aside>
      </div>
    </main>
  );
}
