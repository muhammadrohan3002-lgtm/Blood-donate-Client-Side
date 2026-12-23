import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ClipboardList, HeartHandshake, MapPinned, ShieldAlert } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

const FEATURE_PILLARS = [
  {
    icon: MapPinned,
    title: 'Precision Geo Matching',
    description:
      'Filter verified active blood donors by exact blood group, district, and upazila across all 64 districts.',
    photo:
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80',
  },
  {
    icon: ClipboardList,
    title: 'Real-Time Request Lifecycle',
    description:
      'Track pending requests transparently through donor confirmation (inprogress) until successful completion (done).',
    photo:
      'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80',
  },
  {
    icon: HeartHandshake,
    title: 'Community Blood Bank Support',
    description:
      'Contribute directly through secure Stripe funding to equip volunteer blood camps and emergency logistics.',
    photo:
      'https://images.unsplash.com/photo-1536856136534-bb679c52a9aa?auto=format&fit=crop&w=800&q=80',
  },
];

const ELIGIBILITY_TIPS = [
  'Healthy adults aged 18–60 years weighing at least 50 kg are typically eligible.',
  'Wait at least 120 days between whole blood donations for optimal recovery.',
  'Hydrate well and enjoy a balanced meal at least two hours prior to donating.',
];

export function FeaturedSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
            Platform Impact
          </span>
          <h2 className="section-heading mt-2">How RedPulse Saves Crucial Time</h2>
          <p className="section-subheading">
            Every workflow is engineered for clarity when families need compatible blood urgently.
          </p>
        </div>
        <Link to="/donation-requests" className="shrink-0">
          <Button variant="outline">
            View Pending Requests
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Equal-height, uniform-image 3-column grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FEATURE_PILLARS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, delay: idx * 0.07 }}
            >
              <Card className="h-full flex flex-col overflow-hidden hover:border-crimson-300 dark:hover:border-crimson-900 hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
                <div className="h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                  <img src={item.photo} alt={item.title} className="h-full w-full object-cover" />
                </div>
                <CardContent className="flex-1 flex flex-col">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-crimson-50 dark:bg-crimson-950/60 text-crimson-600 dark:text-crimson-400 mb-4">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 flex-1">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Donor Readiness Strip */}
      <div className="mt-12 rounded-3xl border border-crimson-100 dark:border-crimson-900/60 bg-crimson-50/70 dark:bg-crimson-950/20 p-6 sm:p-8 shadow-md shadow-crimson-100/60 dark:shadow-slate-950/60">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-crimson-600 dark:text-crimson-400" />
              Donor Readiness Checklist
            </h3>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {ELIGIBILITY_TIPS.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link to="/register" className="shrink-0">
            <Button size="lg">Become a Registered Donor</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
