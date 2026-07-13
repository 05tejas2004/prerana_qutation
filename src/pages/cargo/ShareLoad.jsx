const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Upload, Truck, X, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";

const VEHICLE_TYPES = ["Truck", "Pickup", "Tata Ace", "Tempo", "Mini Truck", "Lorry", "Container", "Tractor Trailer", "Courier Van", "Other"];
const SPACE_OPTIONS = ["100 Kg", "250 Kg", "500 Kg", "1000 Kg", "Half Truck", "Full Truck"];
const GOODS_TYPES = ["Furniture", "Electronics", "Agriculture", "Food", "Industrial", "Construction", "Fragile", "Medical", "Retail", "Other"];

export default function ShareLoad() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);
  const [selectedGoods, setSelectedGoods] = useState([]);
  const [form, setForm] = useState({
    current_location: "",
    pickup_address: "",
    destination: "",
    destination_address: "",
    departure_date: "",
    departure_time: "",
    estimated_arrival_date: "",
    estimated_arrival_time: "",
    vehicle_type: "Mini Truck",
    vehicle_number: "",
    vehicle_capacity: "",
    available_space: "500 Kg",
    volume_length: "",
    volume_width: "",
    volume_height: "",
    pricing_type: "Fixed",
    price_per_kg: 0,
    fixed_price: 0,
    special_instructions: "",
    max_stops: 1,
    current_route: "",
    expected_route: "",
    vehicle_photo_url: "",
    cargo_photo_url: "",
    route_photo_url: "",
  });

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const toggleGoods = (g) => {
    setSelectedGoods((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };

  const handleUpload = async (field, e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingField(field);
    try {
      const { file_url } = await db.integrations.Core.UploadFile({ file });
      set(field, file_url);
      toast.success("File uploaded");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedGoods.length === 0) {
      toast.error("Select at least one goods type");
      return;
    }
    if (!form.vehicle_photo_url) {
      toast.error("Please upload a vehicle photo");
      return;
    }
    setSubmitting(true);
    try {
      await db.entities.SharedLoad.create({
        ...form,
        owner_id: user?.id || "",
        owner_name: user?.full_name || user?.email || "",
        owner_phone: "",
        owner_email: user?.email || "",
        goods_allowed: selectedGoods.join(", "),
        status: "Active",
        verified_owner: false,
        views: 0,
      });
      toast.success("Load published successfully!");
      navigate("/cargo/load-owner");
    } catch (err) {
      toast.error("Failed to publish load");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7f9]">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-white/60 hover:text-white"><ArrowLeft size={20} /></button>
          <div>
            <h1 className="font-heading text-xl font-bold text-white">Share Your Load</h1>
            <p className="text-sm text-white/60">Publish your available cargo space for others to book</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="px-4 md:px-6 py-6 max-w-3xl mx-auto space-y-6">
        {/* Route Details */}
        <Section title="Route Details" icon={Truck}>
          <Grid2>
            <Field label="Current Location" required>
              <Input value={form.current_location} onChange={(e) => set("current_location", e.target.value)} placeholder="e.g. Bengaluru" required />
            </Field>
            <Field label="Pickup Address" required>
              <Input value={form.pickup_address} onChange={(e) => set("pickup_address", e.target.value)} placeholder="Full pickup address" required />
            </Field>
            <Field label="Destination" required>
              <Input value={form.destination} onChange={(e) => set("destination", e.target.value)} placeholder="e.g. Mumbai" required />
            </Field>
            <Field label="Destination Address" required>
              <Input value={form.destination_address} onChange={(e) => set("destination_address", e.target.value)} placeholder="Full drop address" required />
            </Field>
            <Field label="Date of Departure" required>
              <Input type="date" value={form.departure_date} onChange={(e) => set("departure_date", e.target.value)} required />
            </Field>
            <Field label="Departure Time" required>
              <Input type="time" value={form.departure_time} onChange={(e) => set("departure_time", e.target.value)} required />
            </Field>
            <Field label="Estimated Arrival Date">
              <Input type="date" value={form.estimated_arrival_date} onChange={(e) => set("estimated_arrival_date", e.target.value)} />
            </Field>
            <Field label="Estimated Arrival Time">
              <Input type="time" value={form.estimated_arrival_time} onChange={(e) => set("estimated_arrival_time", e.target.value)} />
            </Field>
          </Grid2>
          <Grid2>
            <Field label="Current Route">
              <Input value={form.current_route} onChange={(e) => set("current_route", e.target.value)} placeholder="e.g. NH48 via Pune" />
            </Field>
            <Field label="Expected Route">
              <Input value={form.expected_route} onChange={(e) => set("expected_route", e.target.value)} placeholder="e.g. NH48 via Kolhapur" />
            </Field>
          </Grid2>
        </Section>

        {/* Vehicle & Cargo Space */}
        <Section title="Vehicle & Cargo Space" icon={Truck}>
          <Grid2>
            <Field label="Vehicle Type" required>
              <Select value={form.vehicle_type} onValueChange={(v) => set("vehicle_type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{VEHICLE_TYPES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Vehicle Number">
              <Input value={form.vehicle_number} onChange={(e) => set("vehicle_number", e.target.value)} placeholder="KA01AB1234" />
            </Field>
            <Field label="Vehicle Capacity">
              <Input value={form.vehicle_capacity} onChange={(e) => set("vehicle_capacity", e.target.value)} placeholder="e.g. 3 Ton" />
            </Field>
            <Field label="Available Empty Space" required>
              <Select value={form.available_space} onValueChange={(v) => set("available_space", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{SPACE_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Volume — Length">
              <Input value={form.volume_length} onChange={(e) => set("volume_length", e.target.value)} placeholder="e.g. 6 ft" />
            </Field>
            <Field label="Volume — Width">
              <Input value={form.volume_width} onChange={(e) => set("volume_width", e.target.value)} placeholder="e.g. 4 ft" />
            </Field>
            <Field label="Volume — Height">
              <Input value={form.volume_height} onChange={(e) => set("volume_height", e.target.value)} placeholder="e.g. 5 ft" />
            </Field>
            <Field label="Maximum Stops Allowed">
              <Input type="number" min="0" value={form.max_stops} onChange={(e) => set("max_stops", parseInt(e.target.value) || 0)} />
            </Field>
          </Grid2>

          <div className="mt-4">
            <Label className="mb-2 block">Goods Allowed</Label>
            <div className="flex flex-wrap gap-2">
              {GOODS_TYPES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGoods(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${selectedGoods.includes(g) ? "bg-[#0a3d2e] text-white border-[#0a3d2e]" : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"}`}
                >
                  {selectedGoods.includes(g) && <CheckCircle size={10} className="inline mr-1" />}{g}
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Pricing */}
        <Section title="Pricing" icon={Truck}>
          <div className="flex gap-2 mb-4">
            {["Fixed", "Per KG"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => set("pricing_type", p)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${form.pricing_type === p ? "bg-[#c9a227] text-white border-[#c9a227]" : "bg-white text-gray-600 border-gray-200"}`}
              >
                {p === "Fixed" ? "Fixed Price" : "Price Per KG"}
              </button>
            ))}
          </div>
          {form.pricing_type === "Fixed" ? (
            <Field label="Fixed Price (₹)">
              <Input type="number" min="0" value={form.fixed_price} onChange={(e) => set("fixed_price", parseFloat(e.target.value) || 0)} placeholder="e.g. 5000" />
            </Field>
          ) : (
            <Field label="Price Per KG (₹)">
              <Input type="number" min="0" value={form.price_per_kg} onChange={(e) => set("price_per_kg", parseFloat(e.target.value) || 0)} placeholder="e.g. 15" />
            </Field>
          )}
          <div className="mt-4">
            <Field label="Special Instructions">
              <Textarea value={form.special_instructions} onChange={(e) => set("special_instructions", e.target.value)} placeholder="Any special instructions for customers..." rows={3} />
            </Field>
          </div>
        </Section>

        {/* Photo Uploads */}
        <Section title="Upload Photos" icon={Upload}>
          <Grid3>
            <PhotoUpload label="Vehicle Photo" required value={form.vehicle_photo_url} uploading={uploadingField === "vehicle_photo_url"} onChange={(e) => handleUpload("vehicle_photo_url", e)} onClear={() => set("vehicle_photo_url", "")} />
            <PhotoUpload label="Cargo Space Photo" required value={form.cargo_photo_url} uploading={uploadingField === "cargo_photo_url"} onChange={(e) => handleUpload("cargo_photo_url", e)} onClear={() => set("cargo_photo_url", "")} />
            <PhotoUpload label="Route Photo (Optional)" value={form.route_photo_url} uploading={uploadingField === "route_photo_url"} onChange={(e) => handleUpload("route_photo_url", e)} onClear={() => set("route_photo_url", "")} />
          </Grid3>
        </Section>

        {/* Submit */}
        <div className="flex gap-3 justify-end pb-6">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={submitting} className="bg-[#0a3d2e] hover:bg-[#0d4f3c]">
            {submitting ? <><Loader2 size={16} className="animate-spin" /> Publishing...</> : "Publish Load"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-[#0a3d2e]/10 rounded-lg flex items-center justify-center"><Icon size={16} className="text-[#0a3d2e]" /></div>
        <h2 className="font-heading font-semibold text-gray-800">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Grid2({ children }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>;
}
function Grid3({ children }) {
  return <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{children}</div>;
}
function Field({ label, required, children }) {
  return (
    <div>
      <Label className="mb-1 block">{label} {required && <span className="text-red-500">*</span>}</Label>
      {children}
    </div>
  );
}

function PhotoUpload({ label, required, value, uploading, onChange, onClear }) {
  return (
    <div>
      <Label className="mb-1 block">{label} {required && <span className="text-red-500">*</span>}</Label>
      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-gray-200">
          <img src={value} alt={label} className="w-full h-32 object-cover" />
          <button type="button" onClick={onClear} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1"><X size={12} /></button>
        </div>
      ) : (
        <label className={`flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#c9a227] transition-colors ${uploading ? "opacity-50" : ""}`}>
          {uploading ? <Loader2 size={20} className="animate-spin text-gray-400" /> : <Upload size={20} className="text-gray-400" />}
          <span className="text-xs text-gray-400 mt-1">{uploading ? "Uploading..." : "Click to upload"}</span>
          <input type="file" accept="image/*" className="hidden" onChange={onChange} disabled={uploading} />
        </label>
      )}
    </div>
  );
}