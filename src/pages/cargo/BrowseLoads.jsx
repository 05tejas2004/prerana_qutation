const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, Calendar, Clock, Truck, Weight, Package, IndianRupee, Star, ShieldCheck, Lock, Filter, ArrowRight } from "lucide-react";

const VEHICLE_TYPES = ["All", "Truck", "Pickup", "Tata Ace", "Tempo", "Mini Truck", "Lorry", "Container", "Tractor Trailer", "Courier Van"];
const SPACE_OPTIONS = ["All", "100 Kg", "250 Kg", "500 Kg", "1000 Kg", "Half Truck", "Full Truck"];

export default function BrowseLoads() {
  const [loads, setLoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ vehicle: "All", space: "All", sort: "newest" });

  useEffect(() => { loadLoads(); }, []);

  const loadLoads = async () => {
    try {
      const data = await db.entities.SharedLoad.filter({ status: "Active" }, "-created_date", 200);
      setLoads(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const filtered = loads.filter((l) => {
    const matchSearch = !search ||
      l.current_location?.toLowerCase().includes(search.toLowerCase()) ||
      l.destination?.toLowerCase().includes(search.toLowerCase());
    const matchVehicle = filters.vehicle === "All" || l.vehicle_type === filters.vehicle;
    const matchSpace = filters.space === "All" || l.available_space === filters.space;
    return matchSearch && matchVehicle && matchSpace;
  }).sort((a, b) => {
    if (filters.sort === "price-low") return (a.fixed_price || a.price_per_kg || 0) - (b.fixed_price || b.price_per_kg || 0);
    if (filters.sort === "rating") return (b.owner_rating || 0) - (a.owner_rating || 0);
    return new Date(b.created_date) - new Date(a.created_date);
  });

  if (loading) return <div className="p-8 text-center text-gray-400">Loading available loads...</div>;

  return (
    <div className="min-h-screen bg-[#f6f7f9]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <div className="max-w-6xl mx-auto">
          <h1 className="font-heading text-xl font-bold text-white">Browse Available Loads</h1>
          <p className="text-sm text-white/60 mt-1">Find shared cargo space from verified vehicle owners</p>
          <div className="mt-4 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by current location or destination..."
              className="pl-10 bg-white/95 border-white/20"
            />
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto space-y-4">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-3"><Filter size={14} className="text-gray-400" /><span className="text-sm font-medium text-gray-700">Smart Filters</span></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs mb-1">Vehicle Type</Label>
              <Select value={filters.vehicle} onValueChange={(v) => setFilters((p) => ({ ...p, vehicle: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{VEHICLE_TYPES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs mb-1">Available Space</Label>
              <Select value={filters.space} onValueChange={(v) => setFilters((p) => ({ ...p, space: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{SPACE_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs mb-1">Sort By</Label>
              <Select value={filters.sort} onValueChange={(v) => setFilters((p) => ({ ...p, sort: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price-low">Lowest Price</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Results count */}
        <p className="text-sm text-gray-500">{filtered.length} loads found</p>

        {/* Load cards */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Package size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No loads found</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((load) => <LoadCard key={load.id} load={load} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function LoadCard({ load }) {
  const price = load.pricing_type === "Fixed" ? load.fixed_price : load.price_per_kg;
  const priceLabel = load.pricing_type === "Fixed" ? `₹${price}` : `₹${price}/kg`;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all">
      {/* Vehicle photo with blurred overlay */}
      <div className="relative h-40 bg-gray-100">
        {load.vehicle_photo_url ? (
          <img src={load.vehicle_photo_url} alt="Vehicle" className="w-full h-full object-cover blur-sm scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200"><Truck size={40} className="text-gray-300" /></div>
        )}
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white/90 px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <Lock size={12} className="text-gray-700" />
            <span className="text-xs font-semibold text-gray-700">Details Locked</span>
          </div>
        </div>
        {/* Badges */}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <span className="bg-[#0a3d2e] text-white text-[10px] px-2 py-0.5 rounded-full font-medium">{load.vehicle_type}</span>
          {load.verified_owner && <span className="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-0.5"><ShieldCheck size={8} /> Verified</span>}
        </div>
        <div className="absolute top-2 right-2 bg-white/95 px-2 py-1 rounded-lg">
          <span className="text-sm font-bold text-[#0a3d2e]">{priceLabel}</span>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4 space-y-3">
        {/* Route */}
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 text-sm">
              <MapPin size={12} className="text-green-600 shrink-0" />
              <span className="font-semibold text-gray-800 truncate">{load.current_location}</span>
            </div>
          </div>
          <ArrowRight size={14} className="text-gray-300 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 text-sm">
              <MapPin size={12} className="text-red-600 shrink-0" />
              <span className="font-semibold text-gray-800 truncate">{load.destination}</span>
            </div>
          </div>
        </div>

        {/* Locked addresses */}
        <div className="bg-gray-50 rounded-lg p-2 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Lock size={8} /> <span className="blur-[3px] select-none">XXXXXXXXXXXXXX</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Lock size={8} /> <span className="blur-[3px] select-none">XXXXXXXXXXXXXX</span>
          </div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <Detail icon={Calendar} label="Departure" value={load.departure_date} />
          <Detail icon={Clock} label="Time" value={load.departure_time} />
          <Detail icon={Weight} label="Space" value={load.available_space} />
          <Detail icon={Truck} label="Capacity" value={load.vehicle_capacity || "—"} />
        </div>

        {/* Goods allowed */}
        <div className="flex flex-wrap gap-1">
          {load.goods_allowed?.split(",").slice(0, 4).map((g, i) => (
            <span key={i} className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">{g.trim()}</span>
          ))}
        </div>

        {/* Rating */}
        {load.owner_rating > 0 && (
          <div className="flex items-center gap-1 text-xs">
            <Star size={12} className="text-amber-400 fill-amber-400" />
            <span className="font-semibold text-gray-700">{load.owner_rating.toFixed(1)}</span>
            <span className="text-gray-400">Owner Rating</span>
          </div>
        )}

        {/* Unlock CTA */}
        <Link
          to={`/cargo/loads/${load.id}`}
          className="block w-full text-center bg-[#c9a227] hover:bg-[#b8931f] text-white py-2.5 rounded-xl text-sm font-bold transition-colors"
        >
          <Lock size={12} className="inline mr-1" /> Unlock Details — ₹199
        </Link>
      </div>
    </div>
  );
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon size={12} className="text-gray-400 shrink-0" />
      <div>
        <p className="text-[10px] text-gray-400">{label}</p>
        <p className="text-gray-700 font-medium">{value || "—"}</p>
      </div>
    </div>
  );
}