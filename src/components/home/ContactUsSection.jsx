import { useState } from 'react';
import { Clock, Mail, MapPin, PhoneCall, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient, getErrorMessage } from '../../lib/api';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input, Label, Textarea } from '../ui/Input';

export function ContactUsSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await apiClient.post('/contacts', { name, email, message });
      toast.success(data?.message || 'Message sent successfully!');
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to send your message right now.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
                24/7 Coordinator Desk
              </span>
              <h2 className="section-heading mt-2">Contact Us</h2>
              <p className="section-subheading">
                Need help coordinating urgent platelet or whole blood drives? Call our emergency desk or send a note.
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-50 dark:bg-crimson-950/60 text-crimson-600 dark:text-crimson-400 shrink-0">
                  <PhoneCall className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">24/7 Emergency Helpline</p>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5">+880 1700-998877 / +880 2-5501-4422</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-50 dark:bg-crimson-950/60 text-crimson-600 dark:text-crimson-400 shrink-0">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Coordinator Email</p>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5">care@redpulse.org</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-50 dark:bg-crimson-950/60 text-crimson-600 dark:text-crimson-400 shrink-0">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Dispatch Center</p>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Dhanmondi 27, Dhaka • Open Daily
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card className="shadow-xl shadow-slate-200/80 dark:shadow-slate-950/70">
              <CardContent className="p-6 sm:p-8">
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-5">
                  Send a Message to Our Coordinators
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contact-name">Your Name</Label>
                      <Input
                        id="contact-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact-email">Email Address</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your blood drive inquiry or urgent support message..."
                    />
                  </div>
                  <div className="pt-1">
                    <Button type="submit" disabled={sending} size="lg">
                      <Send className="h-4 w-4" />
                      {sending ? 'Sending...' : 'Send Message'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
