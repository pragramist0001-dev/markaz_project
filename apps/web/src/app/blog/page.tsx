"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Calendar,
  Clock,
  ArrowRight,
  Eye,
  Loader2,
  Newspaper,
} from "lucide-react";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCat, setActiveCat] = useState("Barçasi");

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/blog`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        setPosts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    return ["Barçasi", ...cats];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      const matchCat = activeCat === "Barçasi" || p.category === activeCat;
      const matchSearch =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.excerpt?.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [posts, activeCat, searchQuery]);

  const showFeatured =
    activeCat === "Barçasi" && !searchQuery.trim() && filtered.length > 0;
  const featuredPost = showFeatured
    ? filtered.find((p) => p.isFeatured) || filtered[0]
    : null;
  const gridPosts = featuredPost
    ? filtered.filter((p) => p.id !== featuredPost.id)
    : filtered;

  return (
    <main className="flex-1 py-12 lg:py-16 bg-secondary/25 min-h-screen">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Header */}
        <div
          className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-5 mb-8"
          data-aos="fade-up"
        >
          <div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-foreground mb-2">
              Blog va Tadbirlar
            </h1>
            <p className="text-muted-foreground text-base max-w-2xl">
              Markazimizdagi tadbirlar, Hackathon va Demo Day hisobotlari, yangiliklar hamda IT sohasi böyiça foydali maqolalar.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Maqola yoki tadbir qidiriş..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeCat === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="size-10 text-primary animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-12 text-center">
            <Newspaper className="size-10 text-muted-foreground mx-auto mb-3 opacity-60" />
            <h3 className="text-xl font-bold mb-1">Maqolalar topilmadi</h3>
            <p className="text-sm text-muted-foreground mb-5">
              Boşqa bölimni tanlang yoki qidiruv sözini özgartiring.
            </p>
            {(activeCat !== "Barçasi" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCat("Barçasi");
                  setSearchQuery("");
                }}
                className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm"
              >
                Barçasini körsatiş
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-10">
            {/* Featured Card */}
            {featuredPost && (
              <Link
                href={`/blog/${featuredPost.slug || featuredPost.id}`}
                data-aos="fade-up"
                className="group grid grid-cols-1 lg:grid-cols-12 bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-md transition-all"
              >
                <div className="lg:col-span-6 h-64 lg:h-[360px] bg-secondary overflow-hidden relative">
                  {featuredPost.image ? (
                    <img
                      src={resolveImageUrl(featuredPost.image)}
                      alt={featuredPost.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Newspaper className="size-12 opacity-40" />
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs mb-4">
                      <span className="font-bold text-primary bg-primary/10 px-3 py-1 rounded-md">
                        {featuredPost.category}
                      </span>
                      <span className="text-muted-foreground flex items-center gap-1.5">
                        <Calendar className="size-3.5" />
                        {featuredPost.eventDate ||
                          new Date(featuredPost.createdAt).toLocaleDateString("uz-UZ")}
                      </span>
                      <span className="text-muted-foreground flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        {featuredPost.readTime}
                      </span>
                      <span className="text-muted-foreground flex items-center gap-1.5">
                        <Eye className="size-3.5" />
                        {featuredPost.views || 0}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black text-foreground group-hover:text-primary transition-colors leading-snug mb-3">
                      {featuredPost.title}
                    </h2>
                    <p className="text-muted-foreground text-sm sm:text-base leading-relaxed line-clamp-3">
                      {featuredPost.excerpt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-6 mt-6 border-t border-border/70">
                    <span className="text-xs font-semibold text-muted-foreground">
                      {featuredPost.author}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary group-hover:gap-2.5 transition-all">
                      Batafsil öqiş <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Grid */}
            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post, idx) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug || post.id}`}
                    data-aos="fade-up"
                    data-aos-delay={Math.min(idx * 70, 210)}
                    className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="h-48 bg-secondary overflow-hidden relative">
                      {post.image ? (
                        <img
                          src={resolveImageUrl(post.image)}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <Newspaper className="size-10 opacity-40" />
                        </div>
                      )}
                      <span className="absolute top-3 left-3 text-[11px] font-bold bg-background/95 text-foreground px-2.5 py-1 rounded-md shadow-sm">
                        {post.category}
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="size-3.5" />
                          {post.eventDate ||
                            new Date(post.createdAt).toLocaleDateString("uz-UZ")}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="size-3.5" />
                          {post.readTime}
                        </span>
                      </div>

                      <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors leading-snug mb-2 line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-5 flex-1">
                        {post.excerpt}
                      </p>

                      <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs text-muted-foreground">
                        <span className="font-medium">{post.author}</span>
                        <span className="flex items-center gap-1">
                          <Eye className="size-3.5" /> {post.views || 0}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
