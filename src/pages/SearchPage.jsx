import { useState } from 'react';
import { Download, Droplet, Mail, MapPin, Search, UserCheck } from 'lucide-react';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';
import { BLOOD_GROUPS, DISTRICTS, getUpazilasByDistrict } from '../data/bangladeshGeo';
import { apiClient, getErrorMessage } from '../lib/api';
import { DEFAULT_AVATAR } from '../lib/utils';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Spinner } from '../components/common/Spinner';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Label, Select } from '../components/ui/Input';

export function SearchPage() {
  useDynamicTitle('Search Donors');

  const [bloodGroup, setBloodGroup] = useState('O+');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');

  const [donors, setDonors] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const upazilas = getUpazilasByDistrict(district);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setHasSearched(true);
    try {
      const params = {};
      if (bloodGroup) params.bloodGroup = bloodGroup;
      if (district) params.district = district;
      if (upazila) params.upazila = upazila;
      const { data } = await apiClient.get('/donors/search', { params });
      setDonors(Array.isArray(data?.donors) ? data.donors : []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to search donors.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (donors.length === 0) {
      toast.error('Search and locate donors before exporting a PDF.');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('RedPulse – Matching Blood Donors Directory', 14, 18);
    doc.setFontSize(10);
    doc.text(
      `Filter: Blood Group ${bloodGroup || 'All'} | District: ${district || 'All'} | Upazila: ${upazila || 'All'}`,
      14,
      25
    );
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 31);

    let y = 42;
    donors.forEach((donor, index) => {
      if (y > 272) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(11);
      doc.text(`${index + 1}. ${donor.name} (${donor.bloodGroup})`, 14, y);
      doc.setFontSize(9.5);
      doc.text(`Email: ${donor.email} | Location: ${donor.upazila}, ${donor.district}`, 18, y + 5);
      y += 14;
    });

    doc.save(`redpulse-donors-${bloodGroup || 'all'}.pdf`);
    toast.success('Donor search results downloaded as PDF!');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
          Donor Finder
        </span>
        <h1 className="section-heading mt-2">Search Compatible Blood Donors</h1>
        <p className="section-subheading">
          Select blood group, district, and upazila then click Search to reveal matching active donors.
        </p>
      </div>

      <Card className="mb-10 shadow-md">
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <Label htmlFor="search-blood">Blood Group</Label>
              <Select id="search-blood" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-3">
              <Label htmlFor="search-district">District</Label>
              <Select
                id="search-district"
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setUpazila('');
                }}
              >
                <option value="">All Districts</option>
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-3">
              <Label htmlFor="search-upazila">Upazila</Label>
              <Select
                id="search-upazila"
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                disabled={!district}
              >
                <option value="">All Upazilas</option>
                {upazilas.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-3 flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                <Search className="h-4 w-4" />
                {loading ? 'Searching...' : 'Search'}
              </Button>
              {hasSearched && donors.length > 0 && (
                <Button variant="outline" onClick={handleDownloadPdf} title="Download PDF">
                  <Download className="h-4 w-4" />
                  PDF
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {!hasSearched ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center shadow-sm">
          <p className="font-display text-lg font-bold text-slate-900 dark:text-white">Ready to Search</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Choose a blood group and location above, then press Search to display matching active donors.
          </p>
        </div>
      ) : loading ? (
        <Spinner label="Searching active donors..." />
      ) : donors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center shadow-sm">
          <p className="font-display text-lg font-bold text-slate-900 dark:text-white">No Matching Donors Found</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Try widening your district/upazila selection or browsing all active blood donation requests.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donors.map((donor) => (
            <Card key={donor._id} className="h-full flex flex-col hover:shadow-xl hover:-translate-y-0.5 hover:border-crimson-300 dark:hover:border-crimson-900 transition-all duration-200">
              <CardContent className="flex-1 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={donor.avatar || DEFAULT_AVATAR}
                      alt={donor.name}
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_AVATAR;
                      }}
                      className="h-12 w-12 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
                        {donor.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 capitalize">
                        <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                        Active {donor.role}
                      </p>
                    </div>
                  </div>
                  <Badge tone="crimson" className="shrink-0">
                    <Droplet className="h-3 w-3 fill-current" />
                    {donor.bloodGroup}
                  </Badge>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-crimson-500 shrink-0" />
                    <span>
                      {donor.upazila}, {donor.district}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-crimson-500 shrink-0" />
                    <span className="truncate">{donor.email}</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
