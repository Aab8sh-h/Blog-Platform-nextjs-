import Link from "next/link";
import LikeCommentActions from "@/app/components/LikeCommentActions";
import { getPosts } from "@/app/lib/getPosts";

export default async function HomePage() {
  const posts = await getPosts();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10">
      <div className="max-w-5xl mx-auto px-4">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-3">
            📰 Latest Posts
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Discover inspiring stories, expert insights, and creative ideas from
            a community of writers.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {posts.map((post, index) => (
            <div
              key={post.id}
              className={`p-6 transition-colors duration-200 hover:bg-slate-50 ${
                index !== posts.length - 1 ? "border-b border-slate-200" : ""
              }`}
            >
              <Link
                href={`/post/${post.id}`}
                className="block text-2xl font-semibold text-slate-800 hover:text-orange-500 transition-colors line-clamp-2"
              >
                {post.title}
              </Link>

              <div
                className="prose prose-slate max-w-none text-slate-600 text-sm line-clamp-4 mt-2"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />

              <div className="flex items-center justify-between text-sm text-slate-500 mt-4">
                <span>✍ {post.authorName || "Anonymous"}</span>
                <LikeCommentActions postId={post.id} />
              </div>
            </div>
          ))}
        </div>

        {posts.length === 0 && (
          <div className="text-center py-20">
            <p className="text-lg text-slate-500 mb-4">
              No posts yet. Be the first to share your story!
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
