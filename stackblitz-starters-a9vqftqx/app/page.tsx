'use client';
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsdWlkYmFmY2VieXV6d3pnemJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMDY5MDYsImV4cCI6MjExMTU4MjkwNn0.4qSbkIzqIZX2FftDuVrYJYHFF38SapPFbS-wiJIlDkc'
);

export default function JacksonMetricsApp() {
  const [cities, setCities] = useState<any[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>('');
  const [selectedWard, setSelectedWard] = useState<string>('All');
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const [ward, setWard] = useState('Ward 2');
  const [category, setCategory] = useState('Blight / Overgrown Lot');
  const [address, setAddress] = useState('');

  useEffect(() => {
    async function loadCities() {
      const { data, error } = await supabase.from('cities').select('*');
      if (error) {
        setStatusMsg('Database error: ' + error.message);
        return;
      }
      if (data && data.length > 0) {
        setCities(data);
        setSelectedCityId(data[0].id);
      }
    }
    loadCities();
  }, []);

  useEffect(() => {
    if (selectedCityId) {
      fetchIssues();
    }
  }, [selectedCityId]);

  async function fetchIssues() {
    const { data } = await supabase
      .from('municipal_issues')
      .select('*')
      .eq('city_id', selectedCityId)
      .order('id', { ascending: false });

    if (data) setIssues(data);
  }

  async function handleLogViolation(e: React.FormEvent) {
    e.preventDefault();
    if (!address.trim() || !selectedCityId) return;

    setLoading(true);
    setStatusMsg('');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newCaseNumber = `JXN-${randomNum}`;

    const { data: inserted, error } = await supabase
      .from('municipal_issues')
      .insert([
        {
          city_id: selectedCityId,
          external_id: `MANUAL-${Date.now()}`,
          case_number: newCaseNumber,
          ward,
          category,
          address,
          priority: 'High',
          status: 'Open',
        },
      ])
      .select()
      .single();

    if (error || !inserted) {
      setStatusMsg('Insert error: ' + (error?.message || 'Unknown error'));
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/route-violation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ record: inserted }),
      });
      const result = await res.json();
      setStatusMsg('Routing result: ' + JSON.stringify(result));
    } catch (err: any) {
      setStatusMsg('Route call failed: ' + err.message);
    }

    setAddress('');
    await fetchIssues();
    setLoading(false);
  }

  const filteredIssues =
    selectedWard === 'All'
      ? issues
      : issues.filter((item) => item.ward === selectedWard);

  const openCount = filteredIssues.filter((i) => i.status === 'Open').length;
  const routedCount = filteredIssues.filter((i) => i.notification_sent).length;

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {statusMsg && (
          <div className="mb-6 p-4 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-300 text-xs font-mono break-all">
            {statusMsg}
          </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-emerald-400 animate-pulse" />
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-emerald-400">
                Jackson Metrics
              </h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Multi-City Civic Intelligence & Automated Department Routing
            </p>
          </div>

          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <select
              value={selectedCityId}
              onChange={(e) => setSelectedCityId(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-medium text-emerald-300"
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}, {c.state}
                </option>
              ))}
            </select>

            <select
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              <option value="All">All Wards</option>
              <option value="Ward 1">Ward 1</option>
              <option value="Ward 2">Ward 2</option>
              <option value="Ward 3">Ward 3</option>
              <option value="Ward 4">Ward 4</option>
              <option value="Ward 5">Ward 5</option>
              <option value="Ward 6">Ward 6</option>
              <option value="Ward 7">Ward 7</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
            <p className="text-slate-400 text-xs uppercase tracking-wider">City Tracked Cases</p>
            <p className="text-3xl font-bold mt-2">{filteredIssues.length}</p>
          </div>
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
            <p className="text-slate-400 text-xs uppercase tracking-wider">Open Violations</p>
            <p className="text-3xl font-bold text-amber-400 mt-2">{openCount}</p>
          </div>
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
            <p className="text-slate-400 text-xs uppercase tracking-wider">Auto-Routed Alerts</p>
            <p className="text-3xl font-bold text-emerald-400 mt-2">{routedCount}</p>
          </div>
        </div>

        <form
          onSubmit={handleLogViolation}
          className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 mb-8"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-4">
            + Log & Auto-Route New Violation
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <select
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              <option value="Ward 1">Ward 1</option>
              <option value="Ward 2">Ward 2</option>
              <option value="Ward 3">Ward 3</option>
              <option value="Ward 4">Ward 4</option>
              <option value="Ward 5">Ward 5</option>
              <option value="Ward 6">Ward 6</option>
              <option value="Ward 7">Ward 7</option>
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              <option value="Blight / Overgrown Lot">Blight / Overgrown Lot</option>
              <option value="Water Main / Street Leak">Water Main / Street Leak</option>
              <option value="Illegal Dumping">Illegal Dumping</option>
              <option value="Pothole / Road Hazard">Pothole / Road Hazard</option>
            </select>

            <input
              type="text"
              placeholder="Street Address (e.g. 1200 N State St)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="md:col-span-2 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-lg px-4 py-2 text-sm transition cursor-pointer"
            >
              {loading ? 'Routing...' : 'Dispatch Alert'}
            </button>
          </div>
        </form>

        <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-slate-300 uppercase text-xs">
              <tr>
                <th className="p-4">Case ID</th>
                <th className="p-4">Ward</th>
                <th className="p-4">Violation</th>
                <th className="p-4">Address</th>
                <th className="p-4">Responsible Department</th>
                <th className="p-4">Alert Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredIssues.map((issue) => (
                <tr key={issue.id} className="hover:bg-slate-800/40">
                  <td className="p-4 font-mono text-emerald-400">{issue.case_number}</td>
                  <td className="p-4">{issue.ward}</td>
                  <td className="p-4 font-medium">{issue.category}</td>
                  <td className="p-4 text-slate-400">{issue.address}</td>
                  <td className="p-4 text-slate-300">
                    {issue.routed_to_department || 'Unassigned'}
                  </td>
                  <td className="p-4">
                    {issue.notification_sent ? (
