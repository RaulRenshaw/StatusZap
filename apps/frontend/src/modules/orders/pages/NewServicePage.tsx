import { orderService } from "@/modules/orders/services/order.service";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Label } from "@/shared/components/ui/label";
import { Card } from "@/shared/components/ui/card";
import { useProfile } from "@/modules/profile/hooks/useProfile";
import { formatPhoneBR, normalizeBRPhone, openWhatsApp, buildWhatsAppMessage } from "@/shared/utils/format";
import { ArrowLeft, MessageCircle, Send, Smartphone, User } from "lucide-react";
import { toast } from "@/shared/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { trackProductEvent } from "@/shared/analytics/events";

const ITEM_SUGGESTIONS = ["Roupa", "Celular", "Notebook", "Bicicleta", "Eletrodomestico", "Outro"];
const FIRST_OS_KEY = "sr:first_os_created";

export default function NewService() {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const [searchParams] = useSearchParams();
  const isOnboarding = searchParams.get("onboarding") === "1";

  const [submitting, setSubmitting] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(isOnboarding);
  const [showLimitModal, setShowLimitModal] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    device: "",
    description: "",
    observations: "",
  });

  useEffect(() => {
    if (!isOnboarding) return;
    setForm({
      customerName: "Joao Silva",
      customerPhone: "+55 (11) 99999-9999",
      device: "iPhone 13",
      description: "Troca de tela",
      observations: "Em analise",
    });
  }, [isOnboarding]);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const canSubmit =
    form.customerName.trim().length > 1 &&
    normalizeBRPhone(form.customerPhone).length >= 12 &&
    form.device.trim().length > 1 &&
    form.description.trim().length > 2;

  const observations = useMemo(
    () => [form.description.trim(), form.observations.trim()].filter(Boolean).join(" - "),
    [form.description, form.observations]
  );

  function markFirstOsIfNeeded() {
    if (!localStorage.getItem(FIRST_OS_KEY)) {
      localStorage.setItem(FIRST_OS_KEY, "1");
      trackProductEvent("first_os_created");
    }
  }

  async function save(sendWhats: boolean) {
    if (!canSubmit) {
      toast({
        title: "Preencha os campos",
        description: "Nome, telefone, item e descricao sao obrigatorios.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const order = await orderService.create({
        customerName: form.customerName.trim(),
        customerPhone: normalizeBRPhone(form.customerPhone),
        device: form.device.trim(),
        observations,
      });

      markFirstOsIfNeeded();
      toast({ title: "Servico cadastrado!", description: "Link gerado e pronto pra enviar." });

      if (sendWhats && order.customerPhone) {
        const serviceForMsg = { ...order, problem: observations };
        const msg = buildWhatsAppMessage(serviceForMsg as any, profile);
        openWhatsApp(order.customerPhone, msg);
        trackProductEvent("first_whatsapp_sent");
      }

      navigate(`/servico/${order.id}`);
    } catch (e: any) {
      const message = e?.message || "Tente novamente.";
      if ((e?.status === 403 && /limite/i.test(message)) || /limite de ordens/i.test(message)) {
        setShowLimitModal(true);
        trackProductEvent("paywall_viewed", { source: "new_service_limit" });
      } else {
        toast({ title: "Erro ao cadastrar", description: message, variant: "destructive" });
      }
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      <Dialog open={showOnboarding} onOpenChange={setShowOnboarding}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Vamos criar sua primeira OS em menos de 1 minuto.</DialogTitle>
            <DialogDescription>
              Ja deixamos um exemplo preenchido para voce sentir o fluxo completo e chegar no momento aha rapidamente.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <Button onClick={() => setShowOnboarding(false)}>Continuar</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showLimitModal} onOpenChange={setShowLimitModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Voce atingiu o limite do plano gratuito.</DialogTitle>
            <DialogDescription>
              Continue cadastrando novos servicos, remova a marca "Powered by StatusZap" e passe ainda mais profissionalismo com sua propria identidade visual. Pague via PIX e libere o sistema instantaneamente.
            </DialogDescription>
          </DialogHeader>
          <Button
            className="w-full"
            onClick={() => {
              trackProductEvent("checkout_started", { source: "limit_modal" });
              navigate("/assinar");
            }}
          >
            Liberar Sistema via PIX - R$ 29/mes
          </Button>
        </DialogContent>
      </Dialog>

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="font-display text-2xl font-extrabold">Novo servico</h1>
          <p className="text-sm text-muted-foreground">Leva menos de 30 segundos.</p>
        </div>
      </div>

      <Card className="space-y-5 rounded-2xl border-border p-6 shadow-sm">
        <div className="space-y-2">
          <Label htmlFor="name" className="flex items-center gap-1.5 text-sm font-semibold">
            <User className="h-3.5 w-3.5 text-primary" /> Nome do cliente
          </Label>
          <Input id="name" autoFocus value={form.customerName} onChange={(e) => set("customerName", e.target.value)} placeholder="Ex: Maria Silva" className="h-12 rounded-xl text-base" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="flex items-center gap-1.5 text-sm font-semibold">
            <MessageCircle className="h-3.5 w-3.5 text-primary" /> WhatsApp do cliente
          </Label>
          <Input id="phone" inputMode="tel" value={form.customerPhone} onChange={(e) => set("customerPhone", formatPhoneBR(e.target.value))} placeholder="+55 (11) 99999-9999" className="h-12 rounded-xl text-base" />
          <p className="text-xs text-muted-foreground">Usado para enviar o link de acompanhamento.</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="device" className="flex items-center gap-1.5 text-sm font-semibold">
            <Smartphone className="h-3.5 w-3.5 text-primary" /> Item / Servico
          </Label>
          <Input id="device" value={form.device} onChange={(e) => set("device", e.target.value)} placeholder="Ex: Camisa social, iPhone 13, Bicicleta..." className="h-12 rounded-xl text-base" list="items" />
          <datalist id="items">{ITEM_SUGGESTIONS.map((d) => <option key={d} value={d} />)}</datalist>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-sm font-semibold">Descricao do servico</Label>
          <Textarea id="description" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Ex: Ajuste na barra, troca de tela, manutencao..." rows={3} className="resize-none rounded-xl text-base" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="obs" className="text-sm font-semibold">Observacoes <span className="font-normal text-muted-foreground">(opcional)</span></Label>
          <Textarea id="obs" value={form.observations} onChange={(e) => set("observations", e.target.value)} placeholder="Acessorios, valor combinado, prazo..." rows={2} className="resize-none rounded-xl text-base" />
        </div>
      </Card>

      <div className="sticky bottom-20 z-20 flex flex-col gap-2 md:bottom-0 md:flex-row">
        <Button size="lg" disabled={!canSubmit || submitting} onClick={() => save(true)} className="h-14 w-full gap-2 rounded-xl bg-primary text-base font-semibold shadow-glow">
          <MessageCircle className="h-5 w-5" /> Cadastrar e enviar WhatsApp
        </Button>
        <Button size="lg" variant="outline" disabled={!canSubmit || submitting} onClick={() => save(false)} className="h-14 gap-2 rounded-xl text-base font-semibold md:w-auto md:px-6">
          <Send className="h-4 w-4" /> So salvar
        </Button>
      </div>
    </div>
  );
}
