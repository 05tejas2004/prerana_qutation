const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { Search, Truck, Star, MapPin, Phone, CheckCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const VEHICLE_TYPES = ['All','Bike','Auto','Mini Truck','Pickup','Tata Ace','Bolero Pickup','Tempo','Truck','Container','Trailer'];

export default function AvailableTransporters() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterVehicle, setFilterVehicle] = useState('All');

  useEffect(() => { loadProviders(); }, []);

  const loadProviders = async () => {
    try {
      const [allProviders, vehicles] = await Promise.all([
        db.entities.CargoProvider.list(),
        db.entities.CargoVehicle.list(),
      ]);
      const enriched = allProviders.map(p => {
        const pv = vehicles.filter(v => v.provider_id === p.id && v.approval_status === 'Approved');
        return { ...p, vehicleCount: pv.length, vehicleTypes: [...new Set(pv.map(v => v.vehicle_type))] };
      });
      setProviders(enriched.filter(p => p.approval_status === 'Approved'));
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const filtered = providers.filter(p => {
    const ms = !search || p.provider_name?.toLowerCase().includes(search.toLowerCase()) || p.business_name?.toLowerCase().includes(search.toLowerCase()) || p.current_location?.toLowerCase().includes(search.toLowerCase());
    const mv = filterVehicle === 'All' || p.vehicleTypes?.includes(filterVehicle);
    return ms && mv;
  });

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading transporters...</div></div>;

  return (
    <div className="p-6 space-y-6">
      <div><h1 className="text-2xl font-bold text-[#0a3d2e]">Available Transporters</h1><p className="text-sm text-gray-500">Find trusted transport partners for your goods</p></div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input placeholder="Search by name, location..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filterVehicle} onValueChange={setFilterVehicle}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>{VEHICLE_TYPES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(p => (
          <div key={p.id} className="bg-white rounded-xl shadow-sm p-5 space-y-3 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#0a3d2e] flex items-center justify-center text-white font-bold text-lg">{p.provider_name?.charAt(0)}</div>
                <div>
                  <p className="font-semibold text-gray-800">{p.provider_name}</p>
                  <p className="text-xs text-gray-400">{p.business_name || 'Individual'}</p>
                </div>
              </div>
              {p.rating > 0 && <div className="flex items-center gap-1 text-sm"><Star size={14} className="text-yellow-400 fill-yellow-400" /> {p.rating.toFixed(1)}</div>}
            </div>
            <div className="space-y-1 text-sm text-gray-500">
              <p className="flex items-center gap-1"><MapPin size={13} /> {p.current_location || 'Location not set'}</p>
              <p className="flex items-center gap-1"><Truck size={13} /> {p.vehicleCount} vehicle(s) • {p.vehicleTypes?.join(', ') || 'N/A'}</p>
              <p className="flex items-center gap-1"><CheckCircle size={13} className="text-green-500" /> {p.completed_trips} trips completed</p>
            </div>
            <div className="flex gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" className="flex-1"><Phone size={14} /> Contact</Button>
              <a href={`/cargo/book`} className="flex-1"><Button size="sm" className="w-full bg-[#0a3d2e] hover:bg-[#0a3d2e]/90">Book Now</Button></a>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full bg-white rounded-xl shadow-sm p-12 text-center">
            <Truck size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400">No transporters found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}