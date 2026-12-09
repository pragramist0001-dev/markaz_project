"use client";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Trash2, Phone, CheckCircle, Loader2, Search } from "lucide-react";
import { adminFetch } from "@/lib/api";

export default function AdminLeads() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("Barçasi");
  const [search, setSearch] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const res = await adminFetch("/api/leads");
      if (res.ok) setLeads(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchData());
  }, [fetchData]);

  const updateStatus = async (id: number, status: string) => {
    const res = await adminFetch(`/api/leads/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    if (res.ok) fetchData();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Öçirişni tasdiqlaysizmi?")) return;
    const res = await adminFetch(`/api/leads/${id}`, { method: "DELETE" });
    if (res.ok) fetchData();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const matchStatus = statusFilter === "Barçasi" || l.status === statusFilter;
      const matchSearch =
        !q ||
        l.name?.toLowerCase().includes(q) ||
        l.phone?.toLowerCase().includes(q) ||
        l.course?.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [leads, statusFilter, search]);

  if (loading) {
    return (
      <div className="p-8 text-gray-500 flex items-center gap-2">
        <Loader2 className="size-5 animate-spin text-primary" /> Yuklanmoqda...
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Mijozlar sörovlari</h1>
          <p className="text-gray-500 mt-1">Saytdan kelgan barça arizalarni boşqariş</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="inline-flex bg-white border border-gray-200 rounded-xl p-1 self-start">
            {["Barçasi", "Yangi", "Körildi"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  statusFilter === st
                    ? "bg-primary text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="size-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ism yoki telefon..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((lead) => (
          <div
            key={lead.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-bold text-gray-900">{lead.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">{lead.course}</div>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                  lead.status === "Yangi"
                    ? "bg-blue-100 text-blue-600"
                    : "bg-green-100 text-green-600"
                }`}
              >
                {lead.status}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
              <a
                href={`tel:${lead.phone}`}
                className="inline-flex items-center gap-1.5 text-blue-600 font-bold"
              >
                <Phone className="size-3.5" /> {lead.phone}
              </a>
              <span className="text-gray-400">
                {new Date(lead.createdAt).toLocaleDateString("uz-UZ")}
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              {lead.status === "Yangi" && (
                <button
                  onClick={() => updateStatus(lead.id, "Körildi")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-bold"
                >
                  <CheckCircle className="size-3.5" /> Körildi
                </button>
              )}
              <button
                onClick={() => handleDelete(lead.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-bold"
              >
                <Trash2 className="size-3.5" /> Öçiriş
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="p-8 text-center text-gray-400 bg-white rounded-2xl border">
            Hozirça sörovlar yöq
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="p-4 font-bold text-gray-600 text-sm">Ism</th>
                <th className="p-4 font-bold text-gray-600 text-sm">Telefon</th>
                <th className="p-4 font-bold text-gray-600 text-sm">Yönaliş</th>
                <th className="p-4 font-bold text-gray-600 text-sm">Vaqt</th>
                <th className="p-4 font-bold text-gray-600 text-sm">Holat</th>
                <th className="p-4 font-bold text-gray-600 text-sm text-right">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead) => (
                <tr key={lead.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 font-bold text-gray-900">{lead.name}</td>
                  <td className="p-4">
                    <a
                      href={`tel:${lead.phone}`}
                      className="inline-flex items-center gap-1.5 text-blue-600 hover:underline font-medium"
                    >
                      <Phone className="size-3.5" /> {lead.phone}
                    </a>
                  </td>
                  <td className="p-4 text-sm text-gray-600 font-medium">{lead.course}</td>
                  <td className="p-4 text-sm text-gray-500">
                    {new Date(lead.createdAt).toLocaleString("uz-UZ")}
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                        lead.status === "Yangi"
                          ? "bg-blue-100 text-blue-600"
                          : lead.status === "Körildi"
                          ? "bg-green-100 text-green-600"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {lead.status === "Yangi" && (
                        <button
                          onClick={() => updateStatus(lead.id, "Körildi")}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                          title="Körildi qilib belgilaş"
                        >
                          <CheckCircle className="size-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(lead.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Öçiriş"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Hozirça sörovlar yöq
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
