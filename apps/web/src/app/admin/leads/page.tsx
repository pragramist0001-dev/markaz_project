"use client";
import React, { useState, useEffect } from "react";
import { Trash2, Phone, CheckCircle, XCircle, Clock } from "lucide-react";

export default function AdminLeads() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => { fetchData(); }, []);
  
  const fetchData = async () => {
    const token = localStorage.getItem("admin_token");
    const res = await fetch(`${baseUrl}/api/leads`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (res.ok) setLeads(await res.json());
    setLoading(false);
  };

  const updateStatus = async (id: number, status: string) => {
    const token = localStorage.getItem("admin_token");
    await fetch(`${baseUrl}/api/leads/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
    fetchData();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    const token = localStorage.getItem("admin_token");
    await fetch(`${baseUrl}/api/leads/${id}`, { method: "DELETE", headers: { "Authorization": `Bearer ${token}` } });
    fetchData();
  };

  if (loading) return <div className="p-8 text-gray-500">Yuklanmoqda...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Mijozlar so'rovlari</h1>
          <p className="text-gray-500 mt-1">Saytdan kelgan barcha arizalarni boshqarish</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="p-4 font-bold text-gray-600 text-sm">Ism</th>
                <th className="p-4 font-bold text-gray-600 text-sm">Telefon</th>
                <th className="p-4 font-bold text-gray-600 text-sm">Yo'nalish</th>
                <th className="p-4 font-bold text-gray-600 text-sm">Vaqt</th>
                <th className="p-4 font-bold text-gray-600 text-sm">Holat</th>
                <th className="p-4 font-bold text-gray-600 text-sm text-right">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {leads.map(lead => (
                <tr key={lead.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 font-bold text-gray-900">{lead.name}</td>
                  <td className="p-4">
                    <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1.5 text-blue-600 hover:underline font-medium">
                      <Phone className="size-3.5" /> {lead.phone}
                    </a>
                  </td>
                  <td className="p-4 text-sm text-gray-600 font-medium">
                    {lead.course}
                  </td>
                  <td className="p-4 text-sm text-gray-500">
                    {new Date(lead.createdAt).toLocaleString("uz-UZ")}
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                      lead.status === "Yangi" ? "bg-blue-100 text-blue-600" :
                      lead.status === "Ko'rildi" ? "bg-green-100 text-green-600" :
                      "bg-gray-100 text-gray-600"
                    }`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {lead.status === "Yangi" && (
                        <button onClick={() => updateStatus(lead.id, "Ko'rildi")} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Ko'rildi qilib belgilash">
                          <CheckCircle className="size-4" />
                        </button>
                      )}
                      <button onClick={() => handleDelete(lead.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="O'chirish">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">Hozircha so'rovlar yo'q</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
