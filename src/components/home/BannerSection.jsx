import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Droplet, HandCoins, HeartPulse, Search, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { apiClient } from '../../lib/api';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export function BannerSection() {
  const [stats, setStats] = useState({
    activeDonors: 0,
    totalFunding: 0,
    totalRequests: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/stats/public')
      .then(({ data }) => {
        if (!active || !data) return;
        setStats({
          activeDonors: Number(data.activeDonors || 0),
          totalFunding: Number(data.totalFunding || 0),
          totalRequests: Number(data.totalRequests || 0),
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingStats(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const metricCards = [
    {
      label: 'Active Donors',
      value: loadingStats ? '...' : stats.activeDonors.toLocaleString(),
      icon: Users,
      accent: 'text-rose-400',
    },
    {
      label: 'Total Funding',
      value: loadingStats
        ? '...'
        : `$${stats.totalFunding.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
      icon: HandCoins,
      accent: 'text-emerald-400',
    },
    {
      label: 'Total Requests',
      value: loadingStats ? '...' : stats.totalRequests.toLocaleString(),
      icon: Droplet,
      accent: 'text-sky-400',
    },
  ];

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white border-b border-slate-800">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(220,38,38,0.28),_transparent_55%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 space-y-6"
          >
            <Badge tone="crimson" className="bg-crimson-500/15 text-crimson-300 border-crimson-500/30">
              <HeartPulse className="h-3.5 w-3.5" />
              Voluntary Blood Donation Network
            </Badge>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight leading-[1.12]">
              One Unit of Blood Can Save Three Lives Today
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-300 max-w-2xl">
              RedPulse bridges voluntary blood donors and emergency patients across every district and upazila in
              Bangladesh. Register once as a donor or search verified life-saving blood matches in seconds.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/register">
                <Button size="lg">
                  <UserPlus className="h-4 w-4" />
                  Join as a donor
                </Button>
              </Link>
              <Link to="/search">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-slate-700 bg-slate-900 text-white hover:bg-slate-800"
                >
                  <Search className="h-4 w-4" />
                  Search Donors
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              {metricCards.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3.5 flex items-center gap-3 shadow-lg shadow-black/40 hover:shadow-xl hover:shadow-crimson-950/40 hover:border-slate-700 hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <Icon className={`h-5 w-5 shrink-0 ${item.accent}`} />
                    <div>
                      <p className="text-xs text-slate-400">{item.label}</p>
                      <p className="mt-0.5 font-display text-lg font-bold text-white">{item.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-3xl border border-slate-800 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1000&q=80"
                alt="Voluntary blood donation drive"
                className="h-80 sm:h-96 w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-slate-900/80 backdrop-blur-md p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-600 text-white shrink-0">
                    <Droplet className="h-5 w-5 fill-current" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-white">Verified Emergency Coordination</p>
                    <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      Active donor verification & status tracking
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
