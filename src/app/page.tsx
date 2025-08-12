import { db } from "@/app/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import Link from "next/link";
import LikeCommentActions from "@/app/components/LikeCommentActions";

async function getPosts() {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as any[];
}

export default async function HomePage() {
  const posts = await getPosts();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">
            Latest Posts
          </h1>
          <p className="text-slate-500 max-w-2xl mx-auto">
            Discover stories, thinking, and expertise from writers on any topic
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/post/${post.id}`}
              className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-slate-100"
            >
              <div className="p-6">
                <h2 className="text-xl font-bold text-slate-800 mb-3 line-clamp-2">
                  {post.title}
                </h2>

                <div
                  className="prose prose-slate max-w-none text-slate-600 line-clamp-4 mb-4"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <span className="text-sm text-slate-500">
                    {post.authorName || "Anonymous"}
                  </span>
                  <LikeCommentActions postId={post.id} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
