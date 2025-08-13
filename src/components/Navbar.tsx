"use client";

import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { FcGoogle } from "react-icons/fc";

export default function Navbar() {
  const { user, loginWithGoogle, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full bg-white text-slate-800 px-6 py-4 flex justify-between items-center border-b border-slate-200 shadow-sm">
      <Link
        href="/"
        className="text-2xl font-bold text-coral-500 hover:text-coral-600 transition-colors flex items-center gap-1"
      >
        <span className="text-sky-400">✍️</span>
        <span>SereneBlog</span>
      </Link>

      <div className="flex items-center gap-6">
        <Link
          href="/"
          className="hover:text-sky-500 transition-colors font-medium text-slate-700"
        >
          Home
        </Link>

        {user && (
          <Link
            href="/editor/new"
            className="hover:text-sky-500 transition-colors font-medium text-slate-700"
          >
            New Post
          </Link>
        )}

        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">
              Hi, {user.displayName?.split(" ")[0]}
            </span>
            <button
              onClick={logout}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium transition-colors border border-slate-200"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={loginWithGoogle}
            className="px-4 py-2 bg-white hover:bg-slate-50 rounded-lg text-slate-700 font-medium transition-colors border border-slate-300 flex items-center gap-2 shadow-sm hover:shadow-md"
          >
            <FcGoogle className="text-lg" />
            <span>Sign in with Google</span>
          </button>
        )}
      </div>
    </nav>
  );
}
