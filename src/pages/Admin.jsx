import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe, KeyRound, PackageCheck, Rocket, Save, Smartphone } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import UsersList from '@/components/admin/UsersList';
import SharedFiles from '@/components/admin/SharedFiles';

const DEFAULTS = {
  daily_free_limit: 25,
  ollama_model: 'llama3.1',
  chat_system_prompt: '',
  maintenance_notice: '',
};

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [config, setConfig] = useState(DEFAULTS);
  const [configId, setConfigId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [passes, setPasses] = useState([]);

  const is_admin = user && user.role === 'admin';

  const loadConfig = useCallback(async () => {
    const page = await base44.entities.AppConfig.filter({ key: 'main' }, { limit: 1 });
    const c = page.items[0];
    if (c) {
      setConfigId(c.id);
      setConfig({
        daily_free_limit: typeof c.daily_free_limit === 'number' ? c.daily_free_limit : 25,
        ollama_model: c.ollama_model || 'llama3.1',
        chat_system_prompt: c.chat_system_prompt || '',
        maintenance_notice: c.maintenance_notice || '',
      });
    }
  }, []);

  const loadPasses = useCallback(async () => {
    const page = await base44.entities.PremiumPass.filter({}, { sort: '-created_date', limit: 50 });
    setPasses(page.items);
  }, []);

  useEffect(() => {
    if (is_admin) {
      loadConfig();
      loadPasses();
    }
  }, [is_admin, loadConfig, loadPasses]);

  if (!is_admin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="font-display text-lg font-bold">Admin area</h1>
        <p className="text-sm text-muted-foreground">Your account does not have admin access to R3X operations.</p>
        <Link to="/chat" className="btn-neon mt-2 inline-flex px-4 py-2 text-sm">Back to chat</Link>
      </div>
    );
  }

  const setField = (field, value) => setConfig((c) => ({ ...c, [field]: value }));

  const saveConfig = async () => {
    setSaving(true);
    try {
      const payload = {
        daily_free_limit: Number(config.daily_free_limit) || 0,
        ollama_model: config.ollama_model.trim(),
        chat_system_prompt: config.chat_system_prompt,
        maintenance_notice: config.maintenance_notice,
      };
      if (configId) {
        await base44.entities.AppConfig.update(configId, payload);
      } else {
        const created = await base44.entities.AppConfig.create({ key: 'main', ...payload });
        setConfigId(created.id);
      }
      toast({ title: 'Operations settings saved' });
    } finally {
      setSaving(false);
    }
  };

  const setFieldInput = (field) => (e) => setField(field, e.target.value);

  return (
    <div className="mx-auto min-h-screen w-full max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={() => navigate('/chat')} aria-label="Back to chat">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="font-display text-xl font-bold tracking-wide">R3X Operations</h1>
      </div>

      <Tabs defaultValue="operations">
        <TabsList>
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="deployment">Deployment</TabsTrigger>
        </TabsList>

        <TabsContent value="operations" className="mt-4 flex flex-col gap-4">
          <div className="panel flex flex-col gap-4 p-5">
            <h2 className="text-sm font-semibold text-foreground">AI provider & limits</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="daily_free_limit">Daily free message limit</Label>
                <Input id="daily_free_limit" type="number" min="0" value={config.daily_free_limit} onChange={setFieldInput('daily_free_limit')} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ollama_model">Ollama model</Label>
                <Input id="ollama_model" value={config.ollama_model} onChange={setFieldInput('ollama_model')} placeholder="llama3.1" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="chat_system_prompt">Chat system prompt</Label>
              <Textarea id="chat_system_prompt" rows={4} value={config.chat_system_prompt} onChange={setFieldInput('chat_system_prompt')} placeholder="How R3X should behave (leave empty for the default)" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="maintenance_notice">Maintenance notice (shown to users when set)</Label>
              <Textarea id="maintenance_notice" rows={2} value={config.maintenance_notice} onChange={setFieldInput('maintenance_notice')} placeholder="e.g. Scheduled maintenance on Saturday 02:00–04:00 UTC" />
            </div>
            <Button className="btn-neon w-fit px-5" onClick={saveConfig} disabled={saving}>
              <Save className="mr-2 h-4 w-4" /> Save settings
            </Button>
          </div>

        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <div className="panel p-5">
            <h2 className="text-sm font-semibold text-foreground">Premium passes (latest 50)</h2>
            {passes.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No payments yet.</p>
            ) : (
              <div className="scroll-thin mt-3 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="text-muted-foreground">
                    <tr className="border-b border-border">
                      <th className="py-2 pr-3 font-medium">User</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 pr-3 font-medium">Amount</th>
                      <th className="py-2 pr-3 font-medium">Tx ref</th>
                      <th className="py-2 pr-3 font-medium">Active until</th>
                    </tr>
                  </thead>
                  <tbody>
                    {passes.map((p) => (
                      <tr key={p.id} className="border-b border-border/60">
                        <td className="py-2 pr-3">{p.user_email}</td>
                        <td className="py-2 pr-3">
                          <span className={p.status === 'active' ? 'text-accent' : 'text-muted-foreground'}>{p.status}</span>
                        </td>
                        <td className="py-2 pr-3">{p.currency} {p.amount && p.amount.toLocaleString()}</td>
                        <td className="max-w-[180px] truncate py-2 pr-3 text-muted-foreground">{p.tx_ref}</td>
                        <td className="py-2 pr-3">{p.activated_until ? new Date(p.activated_until).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="users" className="mt-4">
          <UsersList />
        </TabsContent>

        <TabsContent value="files" className="mt-4">
          <SharedFiles />
        </TabsContent>

        <TabsContent value="deployment" className="mt-4 flex flex-col gap-4">
          <div className="panel flex items-start gap-3 p-5">
            <Rocket className="h-5 w-5 shrink-0 text-primary" />
            <div className="text-sm">
              <h3 className="font-semibold text-foreground">Publish the website</h3>
              <p className="mt-1 text-muted-foreground">Publish from the app dashboard to get your live URL — required before payment redirects work in production.</p>
            </div>
          </div>
          <div className="panel flex items-start gap-3 p-5">
            <Globe className="h-5 w-5 shrink-0 text-primary" />
            <div className="text-sm">
              <h3 className="font-semibold text-foreground">Custom domain</h3>
              <p className="mt-1 text-muted-foreground">Connect a domain in Domains settings. A custom domain + paid plan is also required to email non-registered users.</p>
            </div>
          </div>
          <div className="panel flex items-start gap-3 p-5">
            <KeyRound className="h-5 w-5 shrink-0 text-primary" />
            <div className="text-sm">
              <h3 className="font-semibold text-foreground">Secrets checklist</h3>
              <p className="mt-1 text-muted-foreground">Set in dashboard settings → environment variables: OLLAMA_BASE_URL (+ optional OLLAMA_API_KEY) for the primary AI, and PAYSTACK_SECRET_KEY for payment verification. Secrets never reach the browser.</p>
            </div>
          </div>
          <div className="panel flex items-start gap-3 p-5">
            <Smartphone className="h-5 w-5 shrink-0 text-primary" />
            <div className="text-sm">
              <h3 className="font-semibold text-foreground">Android app (APK)</h3>
              <p className="mt-1 text-muted-foreground">Full step-by-step APK build instructions (PWABuilder and Capacitor routes) are in the Setup Guide.</p>
              <Link to="/docs#android" className="text-primary hover:underline">Open the Android section</Link>
            </div>
          </div>
          <div className="panel flex items-start gap-3 p-5">
            <PackageCheck className="h-5 w-5 shrink-0 text-primary" />
            <div className="text-sm">
              <h3 className="font-semibold text-foreground">Download source project</h3>
              <p className="mt-1 text-muted-foreground">A complete ZIP of the project source and documentation is available in the Setup Guide.</p>
              <Link to="/docs#download" className="text-primary hover:underline">Open the download section</Link>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}