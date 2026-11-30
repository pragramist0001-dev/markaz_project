"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  User,
  Loader2,
  ArrowRight,
  Newspaper,
} from "lucide-react";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";
import { useSiteData } from "@/context/SiteContext";

export default function BlogDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { refreshSiteData } = useSiteData();
  const [post, setPost] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const trackedSlugRef = useRef<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    Promise.all([
      fetch(`${API_BASE_URL}/api/blog/${encodeURIComponent(slug)}`, { cache: "no-store" }),
      fetch(`${API_BASE_URL}/api/blog`, { cache: "no-store" }),
    ])
      .then(async ([postRes, allRes]) => {
        if (!active) return;
        const postData = postRes.ok ? await postRes.json() : null;
        const allData = allRes.ok ? await allRes.json() : [];
        setPost(postData);
        if (postData && Array.isArray(allData)) {
          setRelated(allData.filter((p: any) => p.id !== postData.id).slice(0, 3));
        }
        setLoading(false);

        if (postData && trackedSlugRef.current !== slug) {
          trackedSlugRef.current = slug;
          try {
            const viewRes = await fetch(
              `${API_BASE_URL}/api/blog/${encodeURIComponent(slug)}/view`,
              { method: "POST", cache: "no-store" }
            );
            if (viewRes.ok && active) {
              const viewData = await viewRes.json();
              setPost((prev: any) => (prev ? { ...prev, views: viewData.views } : prev));
              refreshSiteData();
            }
          } catch {
            // ignore network error on view tracking
          }
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, refreshSiteData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="size-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-black">Maqola topilmadi</h1>
        <Link href="/blog" className="text-primary font-bold hover:underline">
          Blog sahifasiga qaytish
        </Link>
      </div>
    );
  }

  const coverUrl = resolveImageUrl(post.image);

  return (
    <main className="flex-1 py-12 lg:py-16 bg-background">
      <article className="container max-w-3xl mx-auto px-4">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary mb-8 transition-colors"
        >
          <ArrowLeft className="size-4" /> Barcha maqolalarga qaytish
        </Link>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-3 text-xs mb-4">
          <span className="font-bold text-primary bg-primary/10 px-3 py-1 rounded-md">
            {post.category}
          </span>
          <span className="text-muted-foreground flex items-center gap-1.5">
            <Calendar className="size-3.5" />
            {post.eventDate || new Date(post.createdAt).toLocaleDateString("uz-UZ")}
          </span>
          <span className="text-muted-foreground flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {post.readTime}
          </span>
          <span className="text-muted-foreground flex items-center gap-1.5">
            <Eye className="size-3.5" />
            {post.views || 0} marta o&apos;qilgan
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl md:text-[42px] font-black tracking-tight leading-[1.15] text-foreground mb-5">
          {post.title}
        </h1>

        <div className="flex items-center gap-2.5 text-sm text-muted-foreground mb-8 pb-6 border-b border-border">
          <div className="size-8 rounded-full bg-secondary flex items-center justify-center text-foreground">
            <User className="size-4" />
          </div>
          <span className="font-semibold text-foreground">{post.author}</span>
        </div>

        {/* Cover Image */}
        {coverUrl && (
          <div className="rounded-2xl overflow-hidden border border-border mb-9 bg-secondary aspect-[16/9]">
            <img
              src={coverUrl}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Lead Excerpt */}
        {post.excerpt && (
          <p className="text-lg font-medium text-foreground/90 leading-relaxed mb-7 bg-secondary/40 border-l-4 border-primary pl-5 py-3 rounded-r-xl">
            {post.excerpt}
          </p>
        )}

        {/* Body Content */}
        <div className="text-base sm:text-[17px] text-foreground/85 leading-[1.8] whitespace-pre-wrap space-y-4">
          {post.content || post.excerpt}
        </div>

        {/* CTA Banner */}
        <div className="mt-12 p-7 sm:p-9 rounded-2xl bg-secondary/50 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <h3 className="text-xl font-black text-foreground mb-1">
              IT sohasini o&apos;rganishni boshlamoqchimisiz?
            </h3>
            <p className="text-sm text-muted-foreground">
              Offline yoki Online kurslarimizga ro&apos;yxatdan o&apos;tib bepul konsultatsiya oling.
            </p>
          </div>
          <Link
            href="/#contact-form"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 shrink-0"
          >
            Kursga yozilish <ArrowRight className="size-4" />
          </Link>
        </div>
      </article>

      {/* Related posts */}
      {related.length > 0 && (
        <section className="container max-w-5xl mx-auto px-4 mt-16 pt-12 border-t border-border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black tracking-tight">Boshqa maqola va tadbirlar</h2>
            <Link
              href="/blog"
              className="text-sm font-bold text-primary hover:underline inline-flex items-center gap-1"
            >
              Barchasi <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/blog/${item.slug || item.id}`}
                className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all flex flex-col"
              >
                <div className="h-40 bg-secondary overflow-hidden">
                  {item.image ? (
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Newspaper className="size-8 opacity-40" />
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[11px] font-bold text-primary mb-1.5">
                    {item.category}
                  </span>
                  <h3 className="font-bold text-base leading-snug group-hover:text-primary transition-colors line-clamp-2 mb-2">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto pt-3 border-t border-border/60">
                    <span>
                      {item.eventDate ||
                        new Date(item.createdAt).toLocaleDateString("uz-UZ")}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="size-3.5" /> {item.views || 0}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
