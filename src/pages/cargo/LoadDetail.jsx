const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, MapPin, Calendar, Clock, Truck, Weight, Package, Star, ShieldCheck, Lock, CheckCircle, Phone, User, Navigation, MessageSquare, IndianRupee, Loader2, FileText, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const UNLOCK_FEE = 199;

export default function LoadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [load, setLoad] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [paying, setPaying] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => { loadData(); }, [id]);

  const loadData = async () => {
    try {
      const data = await db.entities.SharedLoad.get(id);
      setLoad(data);
      // Check if already unlocked
      const bookings = await db.entities.LoadBooking.filter({ load_id: id, customer_id: user?.id || "guest" }, "-created_date", 10);
      if (bookings.length > 0 && bookings[0].unlocked) {
        setBooking(bookings[0]);
        setUnlocked(true);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleUnlock = async () => {
    setPaying(true);
    try {
      const invoiceNum = `INV-${Date.now().toString().slice(-8)}`;
      const newBooking = await db.entities.LoadBooking.create({
        load_id: id,
        load_owner_id: load.owner_id || "",
        load_owner_name: load.owner_name || "",
        customer_id: user?.id || "guest",
        customer_name: user?.full_name || user?.email || "Guest",
        customer_phone: "",
        customer_email: user?.email || "",
        route_from: load.current_location,
        route_to: load.destination,
        departure_date: load.departure_date,
        vehicle_type: load.vehicle_type,
        available_space: load.available_space,
        unlock_fee: UNLOCK_FEE,
        agreed_price: load.pricing_type === "Fixed" ? load.fixed_price : load.price_per_kg,
        payment_method: paymentMethod,
        payment_status: "Paid",
        unlocked: true,
        invoice_number: invoiceNum,
        status: "Requested",
      });
      setBooking(newBooking);
      setUnlocked(true);
      toast.success("Payment successful! Details unlocked.");
    } catch (err) {
      toast.error("Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading load details...</div>;
  if (!load) return <div className="p-8 text-center"><p className="text-gray-500">Load not found</p><Link to="/cargo/browse-loads" className="text-[#c9a227] text-sm">← Back to browse</Link></div>;

  const price = load.pricing_type === "Fixed" ? load.fixed_price : load.price_per_kg;
  const priceLabel = load.pricing_type === "Fixed" ? `₹${price}` : `₹${price}/kg`;

  return (
    <div className="min-h-screen bg-[#f6f7f9]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-white/60 hover:text-white"><ArrowLeft size={20} /></button>
          <div>
            <h1 className="font-heading text-xl font-bold text-white">{load.current_location} → {load.destination}</h1>
            <p className="text-sm text-white/60">{load.vehicle_type} • Departs {load.departure_date}</p>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Vehicle photo */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="relative h-56 bg-gray-100">
              {load.vehicle_photo_url ? (
                <img src={load.vehicle_photo_url} alt="Vehicle" className={`w-full h-full object-cover ${!unlocked ? "blur-md scale-105" : ""}`} />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><Truck size={48} className="text-gray-300" /></div>
              )}
              {!unlocked && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="bg-white/90 px-4 py-2 rounded-xl flex items-center gap-2">
                    <Lock size={16} className="text-gray-700" />
                    <span className="text-sm font-semibold text-gray-700">Unlock to view full photo</span>
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 flex flex-wrap gap-2">
              <span className="bg-[#0a3d2e]/10 text-[#0a3d2e] text-xs px-2 py-1 rounded-full font-medium">{load.vehicle_type}</span>
              {load.verified_owner && <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full flex items-center gap-1"><ShieldCheck size={10} /> Verified Owner</span>}
              <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full">{load.available_space} available</span>
            </div>
          </div>

          {/* Route details */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-heading font-semibold text-gray-800 mb-4">Route Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <InfoItem icon={MapPin} label="Current Location" value={load.current_location} />
              <InfoItem icon={MapPin} label="Destination" value={load.destination} />
              <InfoItem icon={Calendar} label="Departure Date" value={load.departure_date} />
              <InfoItem icon={Clock} label="Departure Time" value={load.departure_time} />
              <InfoItem icon={Calendar} label="Arrival Date" value={load.estimated_arrival_date || "—"} />
              <InfoItem icon={Clock} label="Arrival Time" value={load.estimated_arrival_time || "—"} />
            </div>

            {/* Locked addresses */}
            <div className="mt-4 pt-4 border-t border-gray-50">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Exact Addresses</h3>
              {unlocked ? (
                <div className="space-y-2">
                  <LockedField icon={MapPin} label="Pickup Address" value={load.pickup_address} unlocked />
                  <LockedField icon={MapPin} label="Drop Address" value={load.destination_address} unlocked />
                </div>
              ) : (
                <div className="space-y-2">
                  <LockedField icon={MapPin} label="Pickup Address" value="XXXXXXXXXXXXXXXXXXX" />
                  <LockedField icon={MapPin} label="Drop Address" value="XXXXXXXXXXXXXXXXXXX" />
                </div>
              )}
            </div>
          </div>

          {/* Cargo space details */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-heading font-semibold text-gray-800 mb-4">Cargo Space Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <InfoItem icon={Truck} label="Vehicle Capacity" value={load.vehicle_capacity || "—"} />
              <InfoItem icon={Weight} label="Available Space" value={load.available_space} />
              <InfoItem icon={Package} label="Volume (L×W×H)" value={`${load.volume_length || "—"} × ${load.volume_width || "—"} × ${load.volume_height || "—"}`} />
              <InfoItem icon={Navigation} label="Max Stops" value={String(load.max_stops || 0)} />
            </div>
            {load.goods_allowed && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Goods Allowed</p>
                <div className="flex flex-wrap gap-1.5">
                  {load.goods_allowed.split(",").map((g, i) => (
                    <span key={i} className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-lg">{g.trim()}</span>
                  ))}
                </div>
              </div>
            )}
            {load.special_instructions && (
              <div className="mt-4 p-3 bg-amber-50 rounded-lg">
                <p className="text-xs font-medium text-amber-800">Special Instructions</p>
                <p className="text-sm text-amber-700 mt-1">{load.special_instructions}</p>
              </div>
            )}
          </div>

          {/* Owner details — locked */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-heading font-semibold text-gray-800 mb-4">Vehicle Owner Details</h2>
            {unlocked ? (
              <div className="grid grid-cols-2 gap-4">
                <LockedField icon={User} label="Driver/Owner Name" value={load.owner_name} unlocked />
                <LockedField icon={Phone} label="Phone Number" value={load.owner_phone || "Contact via platform"} unlocked />
                <LockedField icon={Truck} label="Vehicle Number" value={load.vehicle_number || "—"} unlocked />
                <LockedField icon={Star} label="Owner Rating" value={load.owner_rating > 0 ? `${load.owner_rating.toFixed(1)} ★` : "New"} unlocked />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <LockedField icon={User} label="Driver/Owner Name" value="XXXXXXXXXXX" />
                <LockedField icon={Phone} label="Phone Number" value="XXXXXXXXXXX" />
                <LockedField icon={Truck} label="Vehicle Number" value="XX-XX-XXXX" />
                <LockedField icon={Star} label="Owner Rating" value={load.owner_rating > 0 ? `${load.owner_rating.toFixed(1)} ★` : "New"} unlocked />
              </div>
            )}
          </div>
        </div>

        {/* Sidebar — Unlock / Payment */}
        <div className="space-y-4">
          {unlocked ? (
            <div className="bg-white rounded-2xl shadow-sm border border-green-200 p-5 sticky top-4">
              <div className="flex items-center gap-2 mb-3"><CheckCircle size={20} className="text-green-500" /><h3 className="font-heading font-bold text-gray-800">Details Unlocked!</h3></div>
              <p className="text-sm text-gray-500 mb-4">You now have full access to contact the vehicle owner and book the cargo space.</p>
              <div className="space-y-2 mb-4">
                {["Contact Number", "Driver Name", "Vehicle Number", "Exact Pickup Location", "Exact Destination", "Direct Chat", "Booking Confirmation"].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-sm text-gray-700"><CheckCircle size={14} className="text-green-500" /> {b}</div>
                ))}
              </div>
              {booking && (
                <div className="bg-gray-50 rounded-lg p-3 mb-4 text-xs space-y-1">
                  <p><span className="text-gray-400">Invoice:</span> <span className="font-mono font-semibold text-gray-700">{booking.invoice_number}</span></p>
                  <p><span className="text-gray-400">Amount Paid:</span> <span className="font-semibold text-green-600">₹{UNLOCK_FEE}</span></p>
                  <p><span className="text-gray-400">Status:</span> <span className="font-semibold text-green-600">{booking.status}</span></p>
                </div>
              )}
              <Link to="/cargo/load-customer" className="block w-full text-center bg-[#0a3d2e] hover:bg-[#0d4f3c] text-white py-2.5 rounded-xl text-sm font-bold">Go to My Bookings</Link>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-4">
              <div className="text-center mb-4">
                <div className="w-14 h-14 bg-[#c9a227]/10 rounded-full flex items-center justify-center mx-auto mb-2"><Lock size={24} className="text-[#c9a227]" /></div>
                <h3 className="font-heading font-bold text-gray-800">Unlock Complete Details</h3>
                <p className="text-sm text-gray-500 mt-1">Pay ₹{UNLOCK_FEE} to reveal all information</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 mb-4">
                <p className="text-xs font-semibold text-gray-700 mb-2">You'll get access to:</p>
                <div className="space-y-1.5">
                  {["Contact Number", "Driver Name", "Vehicle Number", "Exact Pickup Location", "Exact Destination", "Live Tracking", "Direct Chat", "Booking Confirmation", "Route Details", "Emergency Contact"].map((b) => (
                    <div key={b} className="flex items-center gap-1.5 text-xs text-gray-600"><CheckCircle size={12} className="text-green-500" /> {b}</div>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs font-medium text-gray-700 mb-2">Payment Method</p>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Credit Card">Credit Card</SelectItem>
                    <SelectItem value="Debit Card">Debit Card</SelectItem>
                    <SelectItem value="Net Banking">Net Banking</SelectItem>
                    <SelectItem value="Wallet">Wallet</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                <span className="text-sm text-gray-600">Unlock Fee</span>
                <span className="text-2xl font-bold text-[#0a3d2e]">₹{UNLOCK_FEE}</span>
              </div>

              <Button onClick={handleUnlock} disabled={paying} className="w-full bg-[#c9a227] hover:bg-[#b8931f] text-white py-3">
                {paying ? <><Loader2 size={16} className="animate-spin" /> Processing...</> : <><Lock size={16} className="mr-1" /> Unlock Now</>}
              </Button>
              <p className="text-[10px] text-gray-400 text-center mt-2 flex items-center justify-center gap-1"><AlertCircle size={10} /> Payment is non-refundable. Details unlock permanently.</p>
            </div>
          )}

          {/* Price info */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <p className="text-xs text-gray-400">Transport Price</p>
            <p className="text-2xl font-bold text-[#0a3d2e]">{priceLabel}</p>
            <p className="text-xs text-gray-400 mt-1">{load.pricing_type === "Fixed" ? "Fixed price for available space" : "Price per kilogram"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={14} className="text-gray-400 mt-0.5 shrink-0" />
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-700">{value || "—"}</p>
      </div>
    </div>
  );
}

function LockedField({ icon: Icon, label, value, unlocked }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={14} className={`mt-0.5 shrink-0 ${unlocked ? "text-green-500" : "text-gray-400"}`} />
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className={`text-sm font-medium ${unlocked ? "text-gray-700" : "text-gray-400 blur-[3px] select-none"}`}>{value}</p>
      </div>
    </div>
  );
}