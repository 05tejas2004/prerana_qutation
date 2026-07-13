const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

import { Printer, Edit, ArrowLeft, Download } from "lucide-react";

const LOGO_URL = "https://media.db.com/images/public/6a36d41a370703b11da4f0dd/70954fb7b_Gemini_Generated_Image_x1m853x1m853x1m81.png";

export default function QuotationView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [q, setQ] = useState(null);
  const [items, setItems] = useState([]);
  const printRef = useRef();

  useEffect(() => {
    db.entities.Quotation.filter({ id }).then(([data]) => {
      if (data) {
        setQ(data);
        try {setItems(JSON.parse(data.items || "[]"));} catch {setItems([]);}
      }
    });
  }, [id]);

  const handlePrint = () => {window.print();};

  if (!q) return (
    <div className="min-h-screen flex items-center justify-center text-gray-400">Loading quotation...</div>
  );

  // Placeholder for unused nav import warning suppression);

  const statusColor = {
    Draft: "bg-gray-100 text-gray-700 border-gray-300",
    Sent: "bg-blue-100 text-blue-700 border-blue-300",
    Accepted: "bg-green-100 text-green-700 border-green-300",
    Rejected: "bg-red-100 text-red-700 border-red-300"
  };

  const numToWords = (n) => {
    if (n === 0) return "Zero";
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const convert = (num) => {
      if (num < 20) return ones[num];
      if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? " " + ones[num % 10] : "");
      if (num < 1000) return ones[Math.floor(num / 100)] + " Hundred" + (num % 100 ? " " + convert(num % 100) : "");
      if (num < 100000) return convert(Math.floor(num / 1000)) + " Thousand" + (num % 1000 ? " " + convert(num % 1000) : "");
      if (num < 10000000) return convert(Math.floor(num / 100000)) + " Lakh" + (num % 100000 ? " " + convert(num % 100000) : "");
      return convert(Math.floor(num / 10000000)) + " Crore" + (num % 10000000 ? " " + convert(num % 10000000) : "");
    };
    const intPart = Math.floor(n);
    const decPart = Math.round((n - intPart) * 100);
    let result = convert(intPart) + " Rupees";
    if (decPart > 0) result += " and " + convert(decPart) + " Paise";
    return result + " Only";
  };

  return (
    <>
      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #printArea, #printArea * { visibility: visible; }
          #printArea { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
          @page { margin: 10mm; size: A4; }
        }
      `}</style>

      {/* Toolbar */}
      <div className="no-print bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-white/70 hover:text-white text-sm"><ArrowLeft size={15} /> Back</button>
          <span className="text-white/30">|</span>
          <span className="font-semibold text-white">{q.quotation_number}</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${statusColor[q.status]}`}>{q.status}</span>
        </div>
        <div className="flex gap-2">
          <Link to={`/quotations/${id}/edit`} className="flex items-center gap-2 px-4 py-2 border border-white/20 text-white rounded-xl text-sm hover:bg-white/10 transition-colors">
            <Edit size={15} /> Edit
          </Link>
          <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-[#c9a227] hover:bg-[#b8931f] text-white rounded-xl text-sm font-bold transition-colors">
            <Printer size={15} /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* A4 Preview */}
      <div className="bg-gray-100 py-8 px-4">
        <div id="printArea" ref={printRef} className="bg-white max-w-4xl mx-auto shadow-lg" style={{ fontFamily: "'Arial', sans-serif" }}>

          {/* Header Band */}
          <div style={{ background: "#1a2f6e", padding: "0 0 0 0" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 32px" }} className="my-1">
              <img src={LOGO_URL} alt="Prerana One" style={{ height: 70, objectFit: "contain", background: "white", borderRadius: 8, padding: 6 }} />
              <div style={{ textAlign: "right", color: "white" }}>
                <div style={{ fontSize: 22, fontWeight: "bold", letterSpacing: 1 }}>PRERANA TECH SOLUTIONS</div>
                <div style={{ color: "#c9a227", fontSize: 11, fontWeight: 600, letterSpacing: 3, marginTop: 2 }}>IT AMC SERVICES</div>
                <div style={{ fontSize: 10, color: "#b0bbdd", marginTop: 6 }}>📞 +91 XXXXX XXXXX | ✉ info@prerana.tech</div>
                <div style={{ fontSize: 10, color: "#b0bbdd" }}>🌐 www.prerana.tech | 📍 Your City, India</div>
              </div>
            </div>
            {/* Gold bar */}
            <div style={{ height: 4, background: "#c9a227" }} />
          </div>

          {/* Title */}
          <div style={{ background: "#f7f9ff", borderBottom: "1px solid #e5eaf5", padding: "14px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: "bold", color: "#1a2f6e", letterSpacing: 2 }}>
                {q.type === "AMC" ? "AMC SERVICE QUOTATION" : "SOLUTION QUOTATION"}
              </div>
              <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>— Prerana Tech Solutions —</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: "bold", color: "#1a2f6e" }}>{q.quotation_number}</div>
              <div style={{ fontSize: 11, color: "#666" }}>Date: {q.quotation_date}</div>
              <div style={{ fontSize: 11, color: "#666" }}>Valid Until: {q.valid_until}</div>
            </div>
          </div>

          <div style={{ padding: "24px 32px" }}>
            {/* Client & AMC info side by side */}
            <div style={{ display: "grid", gridTemplateColumns: q.type === "AMC" ? "1fr 1fr" : "1fr", gap: 16, marginBottom: 24 }}>
              <div style={{ border: "1px solid #e0e7ef", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ background: "#1a2f6e", color: "white", padding: "8px 14px", fontSize: 11, fontWeight: 600, letterSpacing: 1 }}>BILL TO</div>
                <div style={{ padding: "12px 14px", fontSize: 12, lineHeight: 1.8 }}>
                  <div style={{ fontWeight: "bold", fontSize: 13, color: "#1a2f6e" }}>{q.client_name}</div>
                  {q.client_company && <div style={{ color: "#444" }}>{q.client_company}</div>}
                  {q.client_address && <div style={{ color: "#666" }}>{q.client_address}</div>}
                  {q.client_phone && <div style={{ color: "#666" }}>📞 {q.client_phone}</div>}
                  {q.client_email && <div style={{ color: "#666" }}>✉ {q.client_email}</div>}
                </div>
              </div>
              {q.type === "AMC" &&
              <div style={{ border: "1px solid #e0e7ef", borderRadius: 8, overflow: "hidden" }}>
                  <div style={{ background: "#c9a227", color: "white", padding: "8px 14px", fontSize: 11, fontWeight: 600, letterSpacing: 1 }}>AMC CONTRACT DETAILS</div>
                  <div style={{ padding: "12px 14px", fontSize: 12, lineHeight: 1.8 }}>
                    <div><span style={{ color: "#888" }}>Start Date: </span><strong>{q.amc_start_date || "—"}</strong></div>
                    <div><span style={{ color: "#888" }}>End Date: </span><strong>{q.amc_end_date || "—"}</strong></div>
                    <div><span style={{ color: "#888" }}>Visits/Year: </span><strong>{q.amc_visit_count || "—"}</strong></div>
                    <div><span style={{ color: "#888" }}>Coverage: </span><strong>{q.amc_coverage || "—"}</strong></div>
                  </div>
                </div>
              }
            </div>

            {/* Items Table */}
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 20, fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#1a2f6e", color: "white" }}>
                  <th style={{ padding: "10px 12px", textAlign: "left", width: 40 }}>#</th>
                  <th style={{ padding: "10px 12px", textAlign: "left" }}>Description</th>
                  <th style={{ padding: "10px 12px", textAlign: "center", width: 60 }}>Qty</th>
                  <th style={{ padding: "10px 12px", textAlign: "center", width: 70 }}>Unit</th>
                  <th style={{ padding: "10px 12px", textAlign: "right", width: 100 }}>Rate (₹)</th>
                  <th style={{ padding: "10px 12px", textAlign: "right", width: 110 }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) =>
                <tr key={i} style={{ background: i % 2 === 0 ? "#f9fbff" : "white", borderBottom: "1px solid #e5eaf5" }}>
                    <td style={{ padding: "9px 12px", color: "#888" }}>{i + 1}</td>
                    <td style={{ padding: "9px 12px", color: "#222" }}>{item.description}</td>
                    <td style={{ padding: "9px 12px", textAlign: "center" }}>{item.qty}</td>
                    <td style={{ padding: "9px 12px", textAlign: "center", color: "#666" }}>{item.unit}</td>
                    <td style={{ padding: "9px 12px", textAlign: "right" }}>₹{(item.rate || 0).toLocaleString("en-IN")}</td>
                    <td style={{ padding: "9px 12px", textAlign: "right", fontWeight: 600 }}>₹{(item.amount || 0).toLocaleString("en-IN")}</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Totals */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }} className="pl-6 pr-10 mt-5 mb-5 ml-48">
              <div style={{ width: 280 }}>
                {[
                { label: "Subtotal", value: `₹${(q.subtotal || 0).toLocaleString("en-IN")}`, bold: false },
                q.discount > 0 ? { label: `Discount (${q.discount}%)`, value: `-₹${(q.subtotal * q.discount / 100).toLocaleString("en-IN")}`, bold: false, color: "#16a34a" } : null,
                { label: `GST (${q.tax_rate}%)`, value: `₹${(q.tax_amount || 0).toLocaleString("en-IN")}`, bold: false }].
                filter(Boolean).map((row, i) =>
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: 12, borderBottom: "1px solid #f0f0f0", color: row.color || "#555" }}>
                    <span>{row.label}</span><span style={{ fontWeight: row.bold ? "bold" : "normal" }}>{row.value}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "#1a2f6e", color: "white", borderRadius: 6, marginTop: 6, fontSize: 14, fontWeight: "bold" }}>
                  <span>TOTAL</span>
                  <span>₹{(q.total || 0).toLocaleString("en-IN")}</span>
                </div>
                <div style={{ fontSize: 10, color: "#888", marginTop: 6, fontStyle: "italic" }}>
                  {numToWords(q.total || 0)}
                </div>
              </div>
            </div>

            {/* Notes */}
            {q.notes &&
            <div style={{ background: "#f7f9ff", border: "1px solid #e0e7ef", borderRadius: 8, padding: "12px 14px", marginBottom: 16, fontSize: 12 }} className="px-3 mx-2">
                <div style={{ fontWeight: 600, color: "#1a2f6e", marginBottom: 4, fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>Notes</div>
                <div style={{ color: "#555", whiteSpace: "pre-line" }}>{q.notes}</div>
              </div>
            }

            {/* Terms */}
            {q.terms &&
            <div style={{ background: "#fffef7", border: "1px solid #e8dfa0", borderRadius: 8, padding: "12px 14px", marginBottom: 24, fontSize: 11 }}>
                <div style={{ fontWeight: 600, color: "#c9a227", marginBottom: 6, fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>Terms & Conditions</div>
                <div style={{ color: "#666", whiteSpace: "pre-line", lineHeight: 1.7 }}>{q.terms}</div>
              </div>
            }

            {/* Signature */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, marginTop: 16 }}>
              <div style={{ borderTop: "2px solid #1a2f6e", paddingTop: 10 }}>
                <div style={{ fontSize: 11, color: "#888", marginBottom: 30 }}>Client Signature & Date</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#1a2f6e" }}>{q.client_name}</div>
                {q.client_company && <div style={{ fontSize: 10, color: "#888" }}>{q.client_company}</div>}
              </div>
              <div style={{ borderTop: "2px solid #c9a227", paddingTop: 10 }}>
                <div style={{ fontSize: 11, color: "#888", marginBottom: 30 }}>For Prerana Tech Solutions</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#1a2f6e" }}>Authorized Signatory</div>
                <div style={{ fontSize: 10, color: "#888" }}>Prerana Tech Solutions</div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ height: 4, background: "#c9a227" }} />
          <div style={{ background: "#1a2f6e", color: "#b0bbdd", textAlign: "center", padding: "10px 20px", fontSize: 10 }}>
            Prerana One | Prerana Tech Solutions | IT AMC Services | Thank you for your business!
          </div>
        </div>
      </div>
    </>);

}