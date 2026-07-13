const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

import { PlusCircle, Trash2, Save, ArrowLeft, Search, ChevronDown, Package, X } from "lucide-react";

const DEFAULT_TERMS = `1. This quotation is valid for 30 days from the date of issue.
2. Payment terms: 50% advance, 50% on delivery/completion.
3. Prices are inclusive of GST @18% unless stated otherwise.
4. Warranty as per manufacturer terms.
5. Prerana Tech Solutions reserves the right to revise the quotation if specifications change.`;

const AMC_TERMS = `1. AMC contract is valid for 12 months from the start date.
2. Payment: Full advance OR quarterly as agreed.
3. Includes scheduled preventive maintenance visits.
4. Emergency calls covered during business hours (9 AM – 6 PM, Mon–Sat).
5. Consumables and spare parts are chargeable separately.
6. Contract renewable on mutual agreement.`;

const CATEGORY_COLORS = {
  Hardware: "bg-blue-100 text-blue-700",
  Software: "bg-purple-100 text-purple-700",
  AMC: "bg-amber-100 text-amber-700",
  Networking: "bg-cyan-100 text-cyan-700",
  Security: "bg-red-100 text-red-700",
  Support: "bg-green-100 text-green-700",
  Other: "bg-gray-100 text-gray-600",
};

function generateQNumber() {
  const now = new Date();
  return `PTS-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Math.floor(100 + Math.random() * 900)}`;
}

// Catalog picker dropdown
function CatalogPicker({ catalog, onSelect }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const ref = useRef();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const categories = ["All", ...Array.from(new Set(catalog.map(c => c.category)))];
  const filtered = catalog.filter(c =>
    c.active !== false &&
    (filterCat === "All" || c.category === filterCat) &&
    (!search || c.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 border-2 border-dashed border-[#1a2f6e] text-[#0a3d2e] rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors">
        <Package size={15} /> Pick from Catalog <ChevronDown size={13} className={open ? "rotate-180" : ""} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-[520px] bg-white border border-gray-200 rounded-xl shadow-xl z-50">
          <div className="p-3 border-b border-gray-100">
            <div className="relative mb-2">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search services..."
                className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {categories.map(cat => (
                <button key={cat} onClick={() => setFilterCat(cat)}
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium border transition-all ${filterCat === cat ? "bg-[#0a3d2e] text-white border-[#1a2f6e]" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No services found</div>
            ) : filtered.map(item => (
              <button key={item.id} type="button"
                onClick={() => { onSelect(item); setOpen(false); setSearch(""); }}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-50 border-b border-gray-50 text-left transition-colors">
                <div>
                  <div className="text-sm font-medium text-gray-800">{item.name}</div>
                  {item.description && <div className="text-xs text-gray-400 mt-0.5">{item.description}</div>}
                </div>
                <div className="flex items-center gap-2 ml-4 shrink-0">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other}`}>{item.category}</span>
                  <span className="text-sm font-bold text-[#0a3d2e]">₹{(item.rate || 0).toLocaleString("en-IN")}<span className="text-xs font-normal text-gray-400">/{item.unit}</span></span>
                </div>
              </button>
            ))}
          </div>
          <div className="p-2 border-t border-gray-100 bg-gray-50 rounded-b-xl">
            <Link to="/admin/catalog" target="_blank" className="text-xs text-[#0a3d2e] hover:underline">⚙️ Manage Price Catalog →</Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function QuotationForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    quotation_number: generateQNumber(),
    client_name: "",
    client_company: "",
    client_email: "",
    client_phone: "",
    client_address: "",
    quotation_date: new Date().toISOString().split("T")[0],
    valid_until: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    type: "Solution",
    notes: "",
    terms: DEFAULT_TERMS,
    status: "Draft",
    discount: 0,
    tax_rate: 18,
    amc_start_date: "",
    amc_end_date: "",
    amc_visit_count: 4,
    amc_coverage: "Hardware & Software",
  });

  const [items, setItems] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    db.entities.ServiceCatalog.list("name", 200).then(setCatalog);
  }, []);

  useEffect(() => {
    if (isEdit) {
      db.entities.Quotation.filter({ id }).then(([q]) => {
        if (q) {
          setForm({
            quotation_number: q.quotation_number || "",
            client_name: q.client_name || "",
            client_company: q.client_company || "",
            client_email: q.client_email || "",
            client_phone: q.client_phone || "",
            client_address: q.client_address || "",
            quotation_date: q.quotation_date || "",
            valid_until: q.valid_until || "",
            type: q.type || "Solution",
            notes: q.notes || "",
            terms: q.terms || DEFAULT_TERMS,
            status: q.status || "Draft",
            discount: q.discount || 0,
            tax_rate: q.tax_rate ?? 18,
            amc_start_date: q.amc_start_date || "",
            amc_end_date: q.amc_end_date || "",
            amc_visit_count: q.amc_visit_count || 4,
            amc_coverage: q.amc_coverage || "Hardware & Software",
          });
          if (q.items) {
            try { setItems(JSON.parse(q.items)); } catch {}
          }
        }
      });
    }
  }, [id]);

  const addFromCatalog = (catalogItem) => {
    setItems(prev => [...prev, {
      description: catalogItem.name + (catalogItem.description ? ` — ${catalogItem.description}` : ""),
      qty: 1,
      unit: catalogItem.unit || "Nos",
      rate: catalogItem.rate || 0,
      amount: catalogItem.rate || 0,
      catalogId: catalogItem.id,
    }]);
  };

  const addBlankItem = () => setItems(prev => [...prev, { description: "", qty: 1, unit: "Nos", rate: 0, amount: 0 }]);

  const updateItem = (i, field, value) => {
    const newItems = [...items];
    newItems[i][field] = field === "qty" || field === "rate" ? parseFloat(value) || 0 : value;
    newItems[i].amount = newItems[i].qty * newItems[i].rate;
    setItems(newItems);
  };

  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

  const subtotal = items.reduce((s, it) => s + (it.amount || 0), 0);
  const discountAmt = (subtotal * (parseFloat(form.discount) || 0)) / 100;
  const afterDiscount = subtotal - discountAmt;
  const taxAmount = (afterDiscount * (parseFloat(form.tax_rate) || 0)) / 100;
  const total = afterDiscount + taxAmount;

  // Group summary by category
  const summaryCats = items.reduce((acc, item) => {
    const cat = catalog.find(c => c.id === item.catalogId)?.category || "Custom";
    if (!acc[cat]) acc[cat] = 0;
    acc[cat] += item.amount || 0;
    return acc;
  }, {});

  const handleTypeChange = (type) => {
    setForm(f => ({ ...f, type, terms: type === "AMC" ? AMC_TERMS : DEFAULT_TERMS }));
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      ...form,
      discount: parseFloat(form.discount) || 0,
      tax_rate: parseFloat(form.tax_rate) || 18,
      items: JSON.stringify(items),
      subtotal,
      tax_amount: taxAmount,
      total,
    };
    if (isEdit) {
      await db.entities.Quotation.update(id, payload);
      setSaving(false);
      navigate(`/quotations/${id}`);
    } else {
      const created = await db.entities.Quotation.create(payload);
      navigate(`/quotations/${created.id}`);
    }
  };

  const f = (key) => ({ value: form[key], onChange: e => setForm(p => ({ ...p, [key]: e.target.value })) });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">{isEdit ? "Edit Quotation" : "New Quotation"}</h1>
          <p className="text-sm text-white/60 mt-0.5">{isEdit ? "Update quotation details" : "Create a new quotation or AMC contract"}</p>
        </div>
        <div className="flex gap-3 items-center">
          <Link to="/admin/catalog" className="flex items-center gap-1 px-3 py-2 border border-white/20 text-white rounded-xl text-sm hover:bg-white/10">⚙️ Catalog</Link>
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 px-3 py-2 border border-white/20 text-white rounded-xl text-sm hover:bg-white/10"><ArrowLeft size={15} /> Back</button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold disabled:opacity-60">
            <Save size={16} /> {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="flex gap-6">
          {/* LEFT — Main Form */}
          <div className="flex-1 space-y-6 min-w-0">
            {/* Type selector */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-4">Quotation Type</h2>
              <div className="flex gap-4">
                {["Solution", "AMC"].map(t => (
                  <button key={t} onClick={() => handleTypeChange(t)}
                    className={`flex-1 py-4 rounded-xl border-2 font-semibold text-sm transition-all ${form.type === t ? (t === "AMC" ? "border-[#c9a227] bg-amber-50 text-[#c9a227]" : "border-[#1a2f6e] bg-blue-50 text-[#0a3d2e]") : "border-gray-200 text-gray-400 hover:border-gray-300"}`}>
                    {t === "Solution" ? "🖥️ Solution Quotation" : "🔧 AMC Service Quotation"}
                  </button>
                ))}
              </div>
            </div>

            {/* Quotation meta */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-4">Quotation Details</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Quotation Number</label>
                  <input {...f("quotation_number")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Date</label>
                  <input type="date" {...f("quotation_date")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Valid Until</label>
                  <input type="date" {...f("valid_until")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Status</label>
                  <select {...f("status")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20 bg-white">
                    {["Draft", "Sent", "Accepted", "Rejected"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Client Details */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-4">Client Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Client Name *</label>
                  <input {...f("client_name")} placeholder="Full name" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Company</label>
                  <input {...f("client_company")} placeholder="Company name" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Email</label>
                  <input {...f("client_email")} type="email" placeholder="email@example.com" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Phone</label>
                  <input {...f("client_phone")} placeholder="+91 XXXXX XXXXX" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">Address</label>
                  <textarea {...f("client_address")} rows={2} placeholder="Client address" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20 resize-none" />
                </div>
              </div>
            </div>

            {/* AMC Fields */}
            {form.type === "AMC" && (
              <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-6">
                <h2 className="text-sm font-semibold text-[#c9a227] uppercase tracking-wide mb-4">🔧 AMC Contract Details</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">AMC Start Date</label>
                    <input type="date" {...f("amc_start_date")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]/20" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">AMC End Date</label>
                    <input type="date" {...f("amc_end_date")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]/20" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Visits per Year</label>
                    <input type="number" {...f("amc_visit_count")} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]/20" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Coverage</label>
                    <input {...f("amc_coverage")} placeholder="e.g. Hardware & Software" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227]/20" />
                  </div>
                </div>
              </div>
            )}

            {/* Items Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Line Items</h2>
                <CatalogPicker catalog={catalog} onSelect={addFromCatalog} />
              </div>

              {items.length === 0 ? (
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-400">
                  <Package size={32} className="mx-auto mb-2 text-gray-200" />
                  <p className="text-sm">No items added yet.</p>
                  <p className="text-xs mt-1">Pick from the catalog or add a custom item below.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#0a3d2e] text-white text-xs">
                        <th className="px-3 py-2 text-left rounded-tl-lg">#</th>
                        <th className="px-3 py-2 text-left">Description</th>
                        <th className="px-3 py-2 text-center w-16">Qty</th>
                        <th className="px-3 py-2 text-center w-20">Unit</th>
                        <th className="px-3 py-2 text-right w-28">Rate (₹)</th>
                        <th className="px-3 py-2 text-right w-28">Amount (₹)</th>
                        <th className="px-3 py-2 text-center w-10 rounded-tr-lg"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, i) => (
                        <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-3 py-2 text-gray-400 text-xs">{i + 1}</td>
                          <td className="px-2 py-2">
                            <input value={item.description} onChange={e => updateItem(i, "description", e.target.value)}
                              placeholder="Item description..." className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" />
                          </td>
                          <td className="px-2 py-2">
                            <input type="number" value={item.qty} onChange={e => updateItem(i, "qty", e.target.value)}
                              className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" min="1" />
                          </td>
                          <td className="px-2 py-2">
                            <select value={item.unit} onChange={e => updateItem(i, "unit", e.target.value)} className="w-full border border-gray-200 rounded px-1 py-1.5 text-sm focus:outline-none bg-white">
                              {["Nos", "Set", "Lot", "Month", "Year", "Visit", "License", "Unit"].map(u => <option key={u}>{u}</option>)}
                            </select>
                          </td>
                          <td className="px-2 py-2">
                            <input type="number" value={item.rate} onChange={e => updateItem(i, "rate", e.target.value)}
                              className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20" min="0" />
                          </td>
                          <td className="px-2 py-2 text-right font-semibold text-[#0a3d2e]">₹{(item.amount || 0).toLocaleString("en-IN")}</td>
                          <td className="px-2 py-2 text-center">
                            <button onClick={() => removeItem(i)} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <button onClick={addBlankItem} className="mt-3 flex items-center gap-2 text-gray-400 text-sm hover:text-gray-600 border border-dashed border-gray-300 px-3 py-1.5 rounded-lg">
                <PlusCircle size={14} /> Add custom item
              </button>
            </div>

            {/* Notes & Terms */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Notes</h2>
                <textarea {...f("notes")} rows={4} placeholder="Additional notes for the client..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20 resize-none" />
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Terms & Conditions</h2>
                <textarea {...f("terms")} rows={4} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2f6e]/20 resize-none" />
              </div>
            </div>

            <div className="flex justify-end pb-8">
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-8 py-3 bg-[#0a3d2e] text-white rounded-xl font-semibold hover:bg-[#072e22] disabled:opacity-60 shadow-md">
                <Save size={18} /> {saving ? "Saving..." : "Save Quotation"}
              </button>
            </div>
          </div>

          {/* RIGHT — Live Cost Summary */}
          <div className="w-72 shrink-0">
            <div className="sticky top-4 space-y-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-[#0a3d2e] px-4 py-3">
                  <h3 className="text-sm font-semibold text-white">💰 Cost Summary</h3>
                  <p className="text-xs text-blue-200 mt-0.5">Live calculation</p>
                </div>
                <div className="p-4 space-y-3">
                  {/* Category breakdown */}
                  {Object.keys(summaryCats).length > 0 && (
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">By Category</p>
                      {Object.entries(summaryCats).map(([cat, amt]) => (
                        <div key={cat} className="flex justify-between items-center py-1.5 border-b border-gray-50 text-sm">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[cat] || "bg-gray-100 text-gray-600"}`}>{cat}</span>
                          <span className="font-medium text-gray-700">₹{amt.toLocaleString("en-IN")}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Items count */}
                  <div className="flex justify-between text-xs text-gray-500 pt-1">
                    <span>Total Items</span>
                    <span className="font-medium">{items.length}</span>
                  </div>

                  <div className="border-t border-gray-100 pt-3 space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-medium">₹{subtotal.toLocaleString("en-IN")}</span>
                    </div>

                    <div className="flex items-center justify-between text-gray-600">
                      <span>Discount %</span>
                      <input type="number" value={form.discount}
                        onChange={e => setForm(p => ({ ...p, discount: e.target.value }))}
                        className="w-16 border border-gray-200 rounded px-2 py-1 text-right text-sm focus:outline-none" min="0" max="100" />
                    </div>

                    {parseFloat(form.discount) > 0 && (
                      <div className="flex justify-between text-green-600 text-xs">
                        <span>Discount ({form.discount}%)</span>
                        <span>-₹{discountAmt.toLocaleString("en-IN")}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-gray-600">
                      <span>GST %</span>
                      <input type="number" value={form.tax_rate}
                        onChange={e => setForm(p => ({ ...p, tax_rate: e.target.value }))}
                        className="w-16 border border-gray-200 rounded px-2 py-1 text-right text-sm focus:outline-none" min="0" />
                    </div>

                    <div className="flex justify-between text-gray-500 text-xs">
                      <span>GST Amount</span>
                      <span>₹{taxAmount.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  <div className="bg-[#0a3d2e] rounded-lg px-4 py-3 flex justify-between items-center">
                    <span className="text-white font-semibold text-sm">TOTAL</span>
                    <span className="text-white font-bold text-lg">₹{total.toLocaleString("en-IN")}</span>
                  </div>

                  {total > 0 && (
                    <div className="text-xs text-gray-400 italic text-center leading-relaxed">
                      {items.length} item{items.length !== 1 ? "s" : ""} selected
                    </div>
                  )}
                </div>
              </div>

              {/* Quick info */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-[#c9a227] mb-2">💡 Quick Tips</p>
                <ul className="text-xs text-gray-600 space-y-1.5">
                  <li>• Click <strong>"Pick from Catalog"</strong> to add pre-priced services</li>
                  <li>• Rates auto-fill from the price catalog</li>
                  <li>• Adjust qty & rate after adding</li>
                  <li>• <Link to="/admin/catalog" className="text-[#0a3d2e] underline">Manage catalog prices →</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}