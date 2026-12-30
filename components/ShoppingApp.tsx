"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check, CheckCircle2, ClipboardList, History, ListChecks, Pencil, Plus,
  RefreshCw, Save, ShoppingBasket, Trash2, X, Search, Scale,
} from "lucide-react";
import type { ItemWeighing, Purchase, PurchaseItem, PurchaseMode, PurchaseSummary } from "@/lib/types";
import * as S from "./styles";
import { parseNumber, packageTotal, totalWeight, totalPackages } from "@/lib/shopping-math";

const USE_DATABASE = process.env.NEXT_PUBLIC_USE_DATABASE === "true";
const STORAGE_KEY = "lista-facil-mercado:v2";
const LEGACY_STORAGE_KEY = "lista-facil-mercado:v1";
const UNITS = ["un", "kg", "g", "L", "ml", "pct", "cx"];
const CATEGORIES = ["Geral", "Carnes", "Frios", "Hortifruti", "Padaria", "Bebidas", "Mercearia", "Limpeza", "Higiene", "Outros"];

function uid() {
  return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
}

function today() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
}

function itemWeight(item: PurchaseItem) {
  return totalWeight(item.weighings);
}

function itemValue(item: PurchaseItem) {
  return item.purchaseMode === "weighted"
    ? totalPackages(item.weighings)
    : item.quantity * item.unitPrice;
}

function normalizeItem(item: PurchaseItem): PurchaseItem {
  return {
    ...item,
    category: item.category || "Geral",
    purchaseMode: item.purchaseMode === "weighted" ? "weighted" : "standard",
    targetQuantity: Number(item.targetQuantity) || 0,
    weighings: Array.isArray(item.weighings) ? item.weighings : [],
  };
}

function calculatePurchase(purchase: Purchase): Purchase {
  const items = purchase.items.map(normalizeItem);
  return {
    ...purchase,
    items,
    total: items.reduce((sum, item) => sum + itemValue(item), 0),
    pickedCount: items.filter((item) => item.picked).length,
  };
}

function newDemoPurchase(): Purchase {
  return { id: uid(), purchaseDate: today(), status: "active", items: [], total: 0, pickedCount: 0 };
}

function loadDemo(): Purchase[] {
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    if (current) return (JSON.parse(current) as Purchase[]).map(calculatePurchase);
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const migrated = (JSON.parse(legacy) as Purchase[]).map(calculatePurchase);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch {}
  const initial = [newDemoPurchase()];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveDemo(purchases: Purchase[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(purchases));
  window.dispatchEvent(new Event("lista-facil-atualizada"));
}

function money(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value || 0);
}

function decimal(value: number, digits = 3) {
  return new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: digits }).format(value || 0);
}

function dateLabel(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "data não informada";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" }).format(date);
}

function summariesFrom(purchases: Purchase[]): PurchaseSummary[] {
  return [...purchases].sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate)).map((purchase) => ({
    id: purchase.id,
    purchaseDate: purchase.purchaseDate,
    status: purchase.status,
    itemCount: purchase.items.length,
    pickedCount: purchase.pickedCount,
    total: purchase.total,
  }));
}

interface ItemDraft {
  name: string;
  category: string;
  purchaseMode: PurchaseMode;
  targetQuantity: string;
  quantity: string;
  unit: string;
  unitPrice: string;
}

// A scroll-snap wheel works with touch, mouse wheel, clicks and arrow keys.
function Wheel({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (value: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(value);
  useEffect(() => {
    if (ref.current && last.current !== value) {
      last.current = value;
      ref.current.scrollTop = value * 36;
    }
  }, [value]);
  useEffect(() => { if (ref.current) ref.current.scrollTop = last.current * 36; }, []);
  const choose = (next: number) => {
    const bounded = Math.max(0, Math.min(max, next));
    last.current = bounded;
    if (ref.current) ref.current.scrollTop = bounded * 36;
    onChange(bounded);
  };
  return <div className="wheel-column">
    <span className="wheel-label">{label}</span>
    <div className="wheel-frame">
      <div className="wheel-highlight" />
      <div ref={ref} className="wheel" role="spinbutton" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} tabIndex={0}
        onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); choose(value + (e.key === "ArrowUp" ? 1 : -1)); } }}
        onScroll={(e) => { const next = Math.min(max, Math.max(0, Math.round(e.currentTarget.scrollTop / 36))); if (next !== last.current) { last.current = next; onChange(next); } }}>
        {Array.from({ length: max + 1 }, (_, n) => <div key={n} className={n === value ? "wheel-option selected" : "wheel-option"} onClick={() => choose(n)}>{n}</div>)}
      </div>
    </div>
    <div className="wheel-steps"><button type="button" aria-label={`Diminuir ${label}`} onClick={() => choose(value - 1)} disabled={value === 0}>−</button><button type="button" aria-label={`Aumentar ${label}`} onClick={() => choose(value + 1)} disabled={value === max}>+</button></div>
  </div>;
}

function QuantityPicker({ value, onChange, unit, label }: { value: string; onChange: (value: string) => void; unit: string; label: string }) {
  const kg = unit === "kg" || unit === "L";
  const fractional = kg || !Number.isInteger(parseNumber(value));
  const thousandths = Math.round(parseNumber(value) * 1000);
  const whole = Math.floor(thousandths / 1000);
  const fraction = thousandths % 1000;
  const update = (w: number, f: number) => onChange(String((w * 1000 + f) / 1000));
  return <div className="quantity-picker" role="group" aria-label={label}>
    <div className="picker-heading"><span>{label}</span><strong>{decimal(parseNumber(value))} {unit}</strong></div>
    <div className="wheels">
      <Wheel label={kg ? unit : "Quantidade"} value={whole} max={Math.max(unit === "g" || unit === "ml" ? 2000 : 100, whole)} onChange={(n) => update(n, fraction)} />
      {fractional && <>
        <Wheel label="Centenas" value={Math.floor(fraction / 100)} max={9} onChange={(n) => update(whole, n * 100 + fraction % 100)} />
        <Wheel label="Dezenas" value={Math.floor(fraction / 10) % 10} max={9} onChange={(n) => update(whole, Math.floor(fraction / 100) * 100 + n * 10 + fraction % 10)} />
        <Wheel label="Unidades" value={fraction % 10} max={9} onChange={(n) => update(whole, Math.floor(fraction / 10) * 10 + n)} />
      </>}
    </div>
    {fractional && <small className="picker-help">{kg ? (unit === "kg" ? "Três dígitos de gramas" : "Três dígitos de mililitros") : "Casas decimais"} · deslize para ajustar</small>}
  </div>;
}

function ItemFields({ draft, setDraft, autoFocus = false, lockMode = false }: {
  draft: ItemDraft;
  setDraft: (draft: ItemDraft) => void;
  autoFocus?: boolean;
  lockMode?: boolean;
}) {
  const weighted = draft.purchaseMode === "weighted";
  return (
    <>
      <label className="full"><span>Produto</span><S.TextInput autoFocus={autoFocus} placeholder="Ex.: Sobrecoxa de frango" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required maxLength={160} /></label>
      <label><span>Categoria</span><S.Select value={draft.category} onChange={(e) => { const category = e.target.value; setDraft({ ...draft, category, ...(!lockMode && ["Carnes", "Frios"].includes(category) && draft.unit === "un" ? { unit: "kg", purchaseMode: "weighted" as const } : {}) }); }}>{[...new Set([...CATEGORIES, draft.category])].map((category) => <option key={category}>{category}</option>)}</S.Select></label>
      <label><span>Unidade de medida</span><S.Select disabled={weighted} value={weighted ? "kg" : draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })}>{UNITS.map((unit) => <option key={unit} value={unit}>{({ un: "Unidade (un)", kg: "Quilograma (kg)", g: "Grama (g)", L: "Litro (L)", ml: "Mililitro (ml)", pct: "Pacote (pct)", cx: "Caixa (cx)" } as Record<string, string>)[unit]}</option>)}</S.Select></label>
      <div className="full mode-choice" role="group" aria-label="Tipo de compra">
        <button type="button" disabled={lockMode && weighted} aria-pressed={!weighted} onClick={() => setDraft({ ...draft, purchaseMode: "standard" })}>Quantidade única</button>
        <button type="button" aria-pressed={weighted} onClick={() => setDraft({ ...draft, purchaseMode: "weighted", unit: "kg" })}><Scale size={16}/> Várias pesagens</button>
      </div>
      {weighted ? <>
        <QuantityPicker label="Meta de peso (opcional)" unit="kg" value={draft.targetQuantity} onChange={(targetQuantity) => setDraft({ ...draft, targetQuantity })} />
        <small className="full picker-help">Cadastre o produto e adicione cada embalagem com seu peso e preço. A meta zero significa sem meta.</small>
      </> : <>
        <QuantityPicker label="Quantidade" unit={draft.unit} value={draft.quantity} onChange={(quantity) => setDraft({ ...draft, quantity })} />
        <label className="full"><span>Preço por {draft.unit} (R$/{draft.unit})</span><S.TextInput inputMode="decimal" placeholder="0,00" value={draft.unitPrice} onChange={(e) => setDraft({ ...draft, unitPrice: e.target.value })} /></label>
        <div className="live-total">Subtotal <strong>{money(parseNumber(draft.quantity) * parseNumber(draft.unitPrice))}</strong></div>
      </>}
    </>
  );
}

function ItemEditor({ item, onSave, onCancel }: {
  item: PurchaseItem;
  onSave: (draft: ItemDraft) => Promise<void>;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<ItemDraft>({
    name: item.name,
    category: item.category,
    purchaseMode: item.purchaseMode,
    targetQuantity: String(item.targetQuantity || "").replace(".", ","),
    quantity: String(item.quantity).replace(".", ","),
    unit: item.unit,
    unitPrice: String(item.unitPrice).replace(".", ","),
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim()) return;
    setSaving(true);
    setFormError("");
    try { await onSave(draft); } catch (error) { setFormError(error instanceof Error ? error.message : "Não foi possível salvar."); } finally { setSaving(false); }
  };
  return (
    <S.AddForm as="form" onSubmit={submit}>
      <ItemFields draft={draft} setDraft={setDraft} autoFocus lockMode={item.weighings.length > 0} />
      {formError && <S.ErrorNotice role="alert">{formError}</S.ErrorNotice>}
      <S.RowActions>
        <S.PrimaryButton type="submit" disabled={saving}><Save /> {saving ? "Salvando..." : "Salvar alterações"}</S.PrimaryButton>
        <S.IconButton type="button" $danger aria-label="Cancelar edição" onClick={onCancel}><X /></S.IconButton>
      </S.RowActions>
    </S.AddForm>
  );
}

function AddItemForm({ onSave, onCancel }: { onSave: (draft: ItemDraft) => Promise<void>; onCancel: () => void }) {
  const [draft, setDraft] = useState<ItemDraft>({
    name: "", category: "Geral", purchaseMode: "standard", targetQuantity: "", quantity: "1", unit: "un", unitPrice: "0,00",
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim()) return;
    setSaving(true);
    setFormError("");
    try { await onSave(draft); } catch (error) { setFormError(error instanceof Error ? error.message : "Não foi possível salvar."); } finally { setSaving(false); }
  };
  return (
    <S.AddForm onSubmit={submit}>
      <ItemFields draft={draft} setDraft={setDraft} autoFocus />
      {formError && <S.ErrorNotice role="alert">{formError}</S.ErrorNotice>}
      <S.RowActions>
        <S.PrimaryButton type="submit" disabled={saving}><Check /> {saving ? "Salvando..." : "Adicionar produto"}</S.PrimaryButton>
        <S.IconButton type="button" $danger aria-label="Cancelar" onClick={onCancel}><X /></S.IconButton>
      </S.RowActions>
    </S.AddForm>
  );
}

interface WeighingDraft { weightKg: string; totalPrice: string; pricePerKg: string }

function WeighingForm({ item, weighing, onSave, onCancel }: {
  item: PurchaseItem;
  weighing?: ItemWeighing;
  onSave: (draft: WeighingDraft) => Promise<void>;
  onCancel: () => void;
}) {
  const last = item.weighings.at(-1);
  const [draft, setDraft] = useState<WeighingDraft>({ weightKg: weighing ? String(weighing.weightKg) : "1", totalPrice: weighing ? String(weighing.totalPrice).replace(".", ",") : "", pricePerKg: weighing && weighing.weightKg > 0 ? (weighing.totalPrice / weighing.weightKg).toFixed(2).replace(".", ",") : last && last.weightKg > 0 ? (last.totalPrice / last.weightKg).toFixed(2).replace(".", ",") : "" });
  const [priceMode, setPriceMode] = useState<"kg" | "label">(weighing ? "label" : "kg");
  const subtotal = priceMode === "kg" ? packageTotal(parseNumber(draft.weightKg), parseNumber(draft.pricePerKg), "") : packageTotal(0, 0, draft.totalPrice);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const weight = parseNumber(draft.weightKg);
    if (weight <= 0) { setFormError("Escolha um peso maior que zero."); return; }
    setSaving(true);
    setFormError("");
    try { await onSave({ ...draft, totalPrice: priceMode === "label" ? draft.totalPrice : "", pricePerKg: priceMode === "kg" ? draft.pricePerKg : "" }); } catch (error) { setFormError(error instanceof Error ? error.message : "Não foi possível salvar."); } finally { setSaving(false); }
  };
  return (
    <S.WeighingForm onSubmit={submit}>
      <div className="full"><strong>{weighing ? "Editar pesagem" : "Nova pesagem"} — {item.name}</strong><small>Registre uma embalagem de cada vez.</small></div>
      <QuantityPicker label="Peso da embalagem" unit="kg" value={draft.weightKg} onChange={(weightKg) => setDraft({ ...draft, weightKg })} />
      <div className="full mode-choice" role="group" aria-label="Tipo de preço"><button type="button" aria-pressed={priceMode === "kg"} onClick={() => setPriceMode("kg")}>Preço por kg</button><button type="button" aria-pressed={priceMode === "label"} onClick={() => setPriceMode("label")}>Valor da etiqueta</button></div>
      {priceMode === "kg" ? <label className="full"><span>Preço por kg (R$/kg)</span><S.TextInput inputMode="decimal" placeholder="13,99" value={draft.pricePerKg} onChange={(e) => setDraft({ ...draft, pricePerKg: e.target.value })} required /></label> : <label className="full"><span>Valor total da embalagem (R$)</span><S.TextInput inputMode="decimal" placeholder="34,98" value={draft.totalPrice} onChange={(e) => setDraft({ ...draft, totalPrice: e.target.value })} required /></label>}
      <div className="live-total">Total da embalagem <strong>{money(subtotal)}</strong></div>
      {formError && <S.ErrorNotice role="alert">{formError}</S.ErrorNotice>}
      <S.RowActions><S.PrimaryButton type="submit" disabled={saving}><Check /> {saving ? "Salvando..." : "Salvar pesagem"}</S.PrimaryButton><S.IconButton type="button" $danger aria-label="Cancelar pesagem" onClick={onCancel}><X /></S.IconButton></S.RowActions>
    </S.WeighingForm>
  );
}

function WeightedDetails({ item, active, onAdd, onDelete, onEdit }: {
  item: PurchaseItem;
  active: boolean;
  onAdd: () => void;
  onDelete: (weighing: ItemWeighing) => void;
  onEdit: (weighing: ItemWeighing) => void;
}) {
  const weight = itemWeight(item);
  const total = itemValue(item);
  const average = weight > 0 ? total / weight : 0;
  const progress = item.targetQuantity > 0 ? Math.min(100, (weight / item.targetQuantity) * 100) : 0;
  return (
    <S.WeighingDetail>
      <S.WeightStats>
        <div><span>Peso comprado</span><strong>{decimal(weight)} kg{item.targetQuantity > 0 ? ` de ${decimal(item.targetQuantity)} kg` : ""}</strong></div>
        <div><span>Valor acumulado</span><strong>{money(total)}</strong></div>
        <div><span>Preço médio</span><strong>{weight > 0 ? `${money(average)}/kg` : "—"}</strong></div>
      </S.WeightStats>
      {item.targetQuantity > 0 && <S.ProgressTrack><S.ProgressBar style={{ width: `${progress}%` }} /></S.ProgressTrack>}
      {item.weighings.length > 0 && <S.WeighingList>{item.weighings.map((weighing, index) => (
        <S.WeighingRow key={weighing.id}>
          <div><strong>Pacote {index + 1}</strong><span>{decimal(weighing.weightKg)} kg · {money(weighing.totalPrice)}{weighing.weightKg > 0 ? ` · ${money(weighing.totalPrice / weighing.weightKg)}/kg` : ""}</span></div>
          {active && <S.RowActions><S.IconButton aria-label={`Editar pesagem ${index + 1}`} onClick={() => onEdit(weighing)}><Pencil /></S.IconButton><S.IconButton $danger aria-label={`Excluir pesagem ${index + 1}`} onClick={() => onDelete(weighing)}><Trash2 /></S.IconButton></S.RowActions>}
        </S.WeighingRow>
      ))}</S.WeighingList>}
      {active && <S.SecondaryButton type="button" onClick={onAdd}><Plus /> Adicionar pesagem</S.SecondaryButton>}
    </S.WeighingDetail>
  );
}

export default function ShoppingApp() {
  const [view, setView] = useState<"current" | "history">("current");
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [summaries, setSummaries] = useState<PurchaseSummary[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [weighingItemId, setWeighingItemId] = useState<string | null>(null);
  const [editingWeighing, setEditingWeighing] = useState<ItemWeighing | null>(null);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "picked">("all");
  const busy = useRef(false);
  const requestId = useRef(0);
  const viewRef = useRef(view);
  useEffect(() => { viewRef.current = view; }, [view]);

  const refresh = useCallback(async (preferredId?: string, silent = false) => {
    const request = ++requestId.current;
    if (!silent) setLoading(true);
    try {
      if (!USE_DATABASE) {
        const purchases = loadDemo();
        let selected = preferredId ? purchases.find((item) => item.id === preferredId) : purchases.find((item) => item.status === "active");
        if (!selected && viewRef.current === "current") {
          selected = newDemoPurchase();
          purchases.push(selected);
          saveDemo(purchases);
        }
        setSummaries(summariesFrom(purchases));
        setPurchase(selected ? calculatePurchase(selected) : null);
        setError("");
        return;
      }
      setSyncing(true);
      const response = await fetch("/api/purchases", { cache: "no-store" });
      if (!response.ok) throw new Error("Não foi possível carregar suas compras.");
      const data = await response.json();
      if (request !== requestId.current) return;
      setSummaries(data.purchases);
      let selectedId = preferredId ?? data.purchases.find((item: PurchaseSummary) => item.status === "active")?.id;
      if (!selectedId && viewRef.current === "current") {
        const created = await fetch("/api/purchases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ purchaseDate: today() }) });
        if (!created.ok) throw new Error("Não foi possível iniciar uma compra.");
        const createdData = await created.json();
        selectedId = createdData.id;
      }
      if (selectedId) {
        const detail = await fetch(`/api/purchases/${selectedId}`, { cache: "no-store" });
        if (!detail.ok) throw new Error("Não foi possível abrir a compra.");
        const result = await detail.json();
        if (request === requestId.current) setPurchase(result.purchase);
      } else if (request === requestId.current) setPurchase(null);
      if (request === requestId.current) setError("");
    } catch (cause) {
      if (request === requestId.current) setError(cause instanceof Error ? cause.message : "Ocorreu um erro inesperado.");
    } finally {
      if (request === requestId.current) { setLoading(false); setSyncing(false); }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  useEffect(() => {
    const localRefresh = () => { if (!busy.current && !document.hidden && !adding && !editingId && !weighingItemId && view === "current") void refresh(purchase?.id, true); };
    const timer = window.setInterval(localRefresh, 12000);
    window.addEventListener("storage", localRefresh);
    window.addEventListener("lista-facil-atualizada", localRefresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", localRefresh);
      window.removeEventListener("lista-facil-atualizada", localRefresh);
    };
  }, [purchase?.id, refresh, adding, editingId, weighingItemId, view]);

  const mutateDemo = (change: (purchases: Purchase[]) => Purchase[]) => {
    const next = change(loadDemo()).map(calculatePurchase);
    saveDemo(next);
    setSummaries(summariesFrom(next));
    const selected = next.find((item) => item.id === purchase?.id) ?? next.find((item) => item.status === "active") ?? null;
    setPurchase(selected);
  };

  const addItem = async (draft: ItemDraft) => {
    if (!purchase) return;
    const payload = {
      name: draft.name.trim(), category: draft.category, purchaseMode: draft.purchaseMode,
      targetQuantity: parseNumber(draft.targetQuantity), quantity: parseNumber(draft.quantity),
      unit: draft.unit, unitPrice: parseNumber(draft.unitPrice),
    };
    if (!USE_DATABASE) {
      mutateDemo((purchases) => purchases.map((current) => current.id === purchase.id ? {
        ...current,
        items: [...current.items, {
          id: uid(), purchaseId: current.id, ...payload,
          quantity: payload.purchaseMode === "weighted" ? 0 : payload.quantity,
          unit: payload.purchaseMode === "weighted" ? "kg" : payload.unit,
          unitPrice: payload.purchaseMode === "weighted" ? 0 : payload.unitPrice,
          picked: false, position: current.items.length, weighings: [],
        }],
      } : current));
    } else {
      const response = await fetch(`/api/purchases/${purchase.id}/items`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error("Não foi possível adicionar o produto.");
      await refresh(purchase.id, true);
    }
    setAdding(false);
    setQuery("");
    setFilter("all");
  };

  const updateItem = async (id: string, changes: Partial<PurchaseItem> | ItemDraft) => {
    if (!purchase) return;
    const payload = "purchaseMode" in changes && typeof changes.targetQuantity === "string" ? (() => {
      const draft = changes as ItemDraft;
      return {
        name: draft.name.trim(), category: draft.category, purchaseMode: draft.purchaseMode,
        targetQuantity: parseNumber(draft.targetQuantity), quantity: parseNumber(draft.quantity),
        unit: draft.unit, unitPrice: parseNumber(draft.unitPrice),
      };
    })() : changes;
    if (!USE_DATABASE) {
      mutateDemo((purchases) => purchases.map((current) => current.id === purchase.id ? {
        ...current,
        items: current.items.map((item) => item.id === id ? normalizeItem({ ...item, ...payload } as PurchaseItem) : item),
      } : current));
    } else {
      const response = await fetch(`/api/items/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error("Não foi possível atualizar o produto.");
      await refresh(purchase.id, true);
    }
    setEditingId(null);
  };

  const deleteItem = async (id: string) => {
    if (!purchase || !window.confirm("Excluir este produto da lista?")) return;
    if (!USE_DATABASE) {
      mutateDemo((purchases) => purchases.map((current) => current.id === purchase.id ? { ...current, items: current.items.filter((item) => item.id !== id) } : current));
    } else {
      const response = await fetch(`/api/items/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Não foi possível excluir o produto.");
      await refresh(purchase.id, true);
    }
  };

  const addWeighing = async (item: PurchaseItem, draft: WeighingDraft, existing?: ItemWeighing) => {
    if (!purchase) return;
    const weightKg = parseNumber(draft.weightKg);
    const pricePerKg = parseNumber(draft.pricePerKg);
    const totalPrice = packageTotal(weightKg, pricePerKg, draft.totalPrice);
    if (weightKg <= 0) return;
    if (!USE_DATABASE) {
      mutateDemo((purchases) => purchases.map((current) => current.id === purchase.id ? {
        ...current,
        items: current.items.map((candidate) => candidate.id === item.id ? {
          ...candidate,
          weighings: existing ? candidate.weighings.map((entry) => entry.id === existing.id ? { ...entry, weightKg, totalPrice } : entry) : [...candidate.weighings, { id: uid(), itemId: item.id, weightKg, totalPrice, position: candidate.weighings.length }],
        } : candidate),
      } : current));
    } else {
      const response = await fetch(existing ? `/api/weighings/${existing.id}` : `/api/items/${item.id}/weighings`, { method: existing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ weightKg, totalPrice }) });
      if (!response.ok) throw new Error("Não foi possível salvar a pesagem.");
      await refresh(purchase.id, true);
    }
    setWeighingItemId(null);
    setEditingWeighing(null);
  };

  const deleteWeighing = async (item: PurchaseItem, weighing: ItemWeighing) => {
    if (!purchase || !window.confirm(`Excluir a pesagem de ${decimal(weighing.weightKg)} kg?`)) return;
    if (!USE_DATABASE) {
      mutateDemo((purchases) => purchases.map((current) => current.id === purchase.id ? {
        ...current,
        items: current.items.map((candidate) => candidate.id === item.id ? { ...candidate, weighings: candidate.weighings.filter((entry) => entry.id !== weighing.id) } : candidate),
      } : current));
    } else {
      const response = await fetch(`/api/weighings/${weighing.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Não foi possível excluir a pesagem.");
      await refresh(purchase.id, true);
    }
  };

  const finishPurchase = async () => {
    if (!purchase || !window.confirm("Finalizar esta compra? Ela continuará disponível no histórico.")) return;
    if (!USE_DATABASE) mutateDemo((purchases) => purchases.map((current) => current.id === purchase.id ? { ...current, status: "finished" } : current));
    else {
      const response = await fetch(`/api/purchases/${purchase.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "finished" }) });
      if (!response.ok) throw new Error("Não foi possível finalizar a compra.");
    }
    setPurchase(null);
    viewRef.current = "history";
    setView("history");
    await refresh(undefined, true);
  };

  const startPurchase = async () => {
    if (!USE_DATABASE) {
      const purchases = loadDemo();
      const active = purchases.find((item) => item.status === "active");
      const created = active ?? newDemoPurchase();
      if (!active) saveDemo([...purchases, created]);
      setPurchase(created);
    } else {
      const response = await fetch("/api/purchases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ purchaseDate: today() }) });
      if (!response.ok) throw new Error("Não foi possível iniciar uma nova compra.");
      const data = await response.json();
      await refresh(data.id, true);
    }
    viewRef.current = "current";
    setView("current");
  };

  const perform = async (action: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    try { await action(); } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível concluir a ação."); } finally { busy.current = false; }
  };
  const visibleItems = useMemo(() => (purchase?.items ?? []).filter((item) =>
    (filter === "all" || (filter === "picked" ? item.picked : !item.picked)) &&
    `${item.name} ${item.category}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(query.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase())
  ), [purchase, query, filter]);
  const completed = useMemo(() => purchase?.items.filter((item) => item.picked).length ?? 0, [purchase]);

  if (loading) return <><S.GlobalStyle /><S.Loading>Preparando sua lista...</S.Loading></>;

  return (
    <S.Shell>
      <S.GlobalStyle />
      <S.Header><S.HeaderInner><S.Brand><S.BrandIcon><ShoppingBasket /></S.BrandIcon><div><h1>Lista Fácil</h1><span>Mercado</span></div></S.Brand><S.SyncBadge title={USE_DATABASE ? "Sincronização automática" : "Modo local de demonstração"}><RefreshCw className={syncing ? "spin" : ""} /><span>{USE_DATABASE ? (error ? "Sem conexão" : syncing ? "Sincronizando" : "Sincronizado") : "Teste local"}</span></S.SyncBadge></S.HeaderInner></S.Header>
      <S.Main>
        <S.Navigation aria-label="Navegação principal"><S.NavButton $active={view === "current"} onClick={() => { viewRef.current = "current"; setView("current"); setQuery(""); setFilter("all"); setAdding(false); setEditingId(null); setWeighingItemId(null); void refresh(); }}><ListChecks size={16} /> Lista atual</S.NavButton><S.NavButton $active={view === "history"} onClick={() => { viewRef.current = "history"; setView("history"); setAdding(false); setEditingId(null); setWeighingItemId(null); void refresh(undefined, true); }}><History size={16} /> Histórico</S.NavButton></S.Navigation>
        {!USE_DATABASE && <S.Notice>Modo de demonstração: os dados estão somente neste navegador.</S.Notice>}
        {error && <S.ErrorNotice role="alert">{error} <button type="button" onClick={() => void refresh(purchase?.id)}>Tentar novamente</button></S.ErrorNotice>}
        {view === "history" ? (
          <HistoryView summaries={summaries.filter((item) => item.status === "finished")} onOpen={(id) => { setView("current"); setFilter("all"); setQuery(""); void refresh(id); }} onStart={() => void perform(startPurchase)} />
        ) : purchase ? (
          <>
            <S.PurchaseHead><div><h2>{purchase.status === "active" ? "Compra atual" : "Compra finalizada"}</h2><p>{dateLabel(purchase.purchaseDate)} · {completed} de {purchase.items.length} pegos</p></div>{purchase.status === "active" && <S.SecondaryButton onClick={() => void refresh(purchase.id)}><RefreshCw /> Atualizar</S.SecondaryButton>}</S.PurchaseHead>
            {purchase.status === "active" && <div className="add-toolbar"><S.PrimaryButton onClick={() => { setAdding(!adding); setEditingId(null); setWeighingItemId(null); }}><Plus /> {adding ? "Fechar cadastro" : "Adicionar produto"}</S.PrimaryButton></div>}
            {adding && purchase.status === "active" && <S.Panel className="form-panel"><AddItemForm onSave={addItem} onCancel={() => setAdding(false)} /></S.Panel>}
            <div className="progress-summary"><span>{completed} de {purchase.items.length} produtos no carrinho</span><strong>{purchase.items.length ? Math.round(completed / purchase.items.length * 100) : 0}%</strong></div>
            <S.ProgressTrack><S.ProgressBar style={{ width: `${purchase.items.length ? completed / purchase.items.length * 100 : 0}%` }} /></S.ProgressTrack>
            <div className="search-box"><Search size={19}/><S.TextInput placeholder="Buscar produto ou categoria" aria-label="Buscar produto" value={query} onChange={(e) => setQuery(e.target.value)} />{query && <S.IconButton aria-label="Limpar busca" onClick={() => setQuery("")}><X/></S.IconButton>}</div>
            <div className="filter-tabs" role="group" aria-label="Filtrar lista">
              {([["all", "Todos"], ["pending", "Pendentes"], ["picked", "No carrinho"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
            </div>
            {purchase.items.length === 0 ? <S.Panel><S.Empty><ShoppingBasket /><h3>Sua lista está vazia</h3><p>Adicione o primeiro produto da compra.</p></S.Empty></S.Panel> : visibleItems.length === 0 ? <S.Empty><Search /><h3>Nenhum produto encontrado</h3><p>Altere o filtro ou a busca.</p></S.Empty> : (
              <div className="category-list">
                {[...new Set(visibleItems.map((item) => item.category || "Geral"))].map((category) => <section className="category-group" key={category}>
                  <h3>{category} <span>{visibleItems.filter((item) => (item.category || "Geral") === category).length}</span></h3>
                  <div className="product-grid">
                    {visibleItems.filter((item) => (item.category || "Geral") === category).map((item) => <S.MobileCard key={item.id} $picked={item.picked}>
                      <S.MobileTop><S.CheckButton $checked={item.picked} aria-pressed={item.picked} aria-label={item.picked ? "Desmarcar " + item.name : "Marcar " + item.name + " como pego"} disabled={purchase.status === "finished"} onClick={() => void perform(() => updateItem(item.id, { picked: !item.picked }))}>{item.picked && <Check />}</S.CheckButton>
                        <S.MobileProduct><strong>{item.name}</strong><small>{item.purchaseMode === "weighted" ? "Pesagens fracionadas" : `${decimal(item.quantity)} ${item.unit} × ${money(item.unitPrice)}/${item.unit}`}</small></S.MobileProduct>
                        <div className="product-price">{money(itemValue(item))}</div>
                      </S.MobileTop>
                      {item.purchaseMode === "weighted" && <WeightedDetails item={item} active={purchase.status === "active"} onAdd={() => { setEditingWeighing(null); setWeighingItemId(item.id); setEditingId(null); setAdding(false); }} onEdit={(weighing) => { setEditingWeighing(weighing); setWeighingItemId(item.id); setEditingId(null); setAdding(false); }} onDelete={(weighing) => void perform(() => deleteWeighing(item, weighing))} />}
                      {purchase.status === "active" && <div className="card-actions"><S.SecondaryButton onClick={() => { setEditingId(editingId === item.id ? null : item.id); setWeighingItemId(null); setAdding(false); }}><Pencil /> Editar</S.SecondaryButton><S.IconButton $danger aria-label={`Excluir ${item.name}`} onClick={() => void perform(() => deleteItem(item.id))}><Trash2 /></S.IconButton></div>}
                      {editingId === item.id && <ItemEditor key={item.id} item={item} onSave={(draft) => updateItem(item.id, draft)} onCancel={() => setEditingId(null)} />}
                      {weighingItemId === item.id && <WeighingForm key={editingWeighing?.id ?? "new"} item={item} weighing={editingWeighing ?? undefined} onSave={(draft) => addWeighing(item, draft, editingWeighing ?? undefined)} onCancel={() => { setWeighingItemId(null); setEditingWeighing(null); }} />}
                    </S.MobileCard>)}
                  </div>
                </section>)}
              </div>
            )}
            <S.TotalBar><div><span>Total da lista</span><strong>{money(purchase.total)}</strong><small> No carrinho: {money(purchase.items.filter((item) => item.picked).reduce((sum, item) => sum + itemValue(item), 0))}</small></div>{purchase.status === "active" && <S.PrimaryButton onClick={() => void perform(finishPurchase)} disabled={!purchase.items.length}><CheckCircle2 /> Finalizar compra</S.PrimaryButton>}</S.TotalBar>
          </>
        ) : <S.Empty><ClipboardList /><h3>Nenhuma compra em andamento</h3><p>Comece uma nova lista para a próxima ida ao mercado.</p><br /><S.PrimaryButton onClick={() => void perform(startPurchase)}><Plus /> Nova compra</S.PrimaryButton></S.Empty>}
      </S.Main>
    </S.Shell>
  );
}

function HistoryView({ summaries, onOpen, onStart }: { summaries: PurchaseSummary[]; onOpen: (id: string) => void; onStart: () => void }) {
  return (
    <><S.PurchaseHead><div><h2>Histórico de compras</h2><p>Consulte as listas e os valores das compras anteriores.</p></div><S.PrimaryButton onClick={onStart}><Plus /> Nova compra</S.PrimaryButton></S.PurchaseHead>{summaries.length === 0 ? <S.Panel><S.Empty><History /><h3>Ainda não há compras finalizadas</h3><p>Quando finalizar sua primeira compra, ela aparecerá aqui.</p></S.Empty></S.Panel> : <S.HistoryGrid>{summaries.map((item) => <S.HistoryCard key={item.id} onClick={() => onOpen(item.id)}><h3>Compra de {dateLabel(item.purchaseDate)}</h3><div><span>Produtos</span><strong>{item.itemCount}</strong></div><div><span>Itens pegos</span><strong>{item.pickedCount}</strong></div><div><span>Total</span><strong>{money(item.total)}</strong></div></S.HistoryCard>)}</S.HistoryGrid>}</>
  );
}

