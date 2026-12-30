"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check, CheckCircle2, ClipboardList, History, ListChecks, Pencil, Plus,
  RefreshCw, ShoppingBasket, Trash2, X, Search, AlertTriangle,
} from "lucide-react";
import type { Purchase, PurchaseItem, PurchaseSummary } from "@/lib/types";
import * as S from "./styles";
import { parseNumber, totalWeight, totalPackages, validDecimal, budgetState } from "@/lib/shopping-math";

const USE_DATABASE = process.env.NEXT_PUBLIC_USE_DATABASE === "true";
const STORAGE_KEY = "lista-facil-mercado:v2";
const LEGACY_STORAGE_KEY = "lista-facil-mercado:v1";
const BUDGET_PREFIX = "lista-facil-mercado:budget:";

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
  quantity: string;
  unit: string;
  unitPrice: string;
}

function ItemForm({ item, onSave, onCancel }: {
  item?: PurchaseItem;
  onSave: (draft: ItemDraft) => Promise<void>;
  onCancel: () => void;
}) {
  const legacyWeighted = item?.purchaseMode === "weighted";
  const [draft, setDraft] = useState<ItemDraft>({
    name: item?.name ?? "",
    quantity: item ? String(legacyWeighted ? itemWeight(item) : item.quantity).replace(".", ",") : "1",
    unit: legacyWeighted ? "kg" : item?.unit ?? "un",
    unitPrice: item ? String(legacyWeighted && itemWeight(item) > 0 ? (itemValue(item) / itemWeight(item)).toFixed(2) : item.unitPrice).replace(".", ",") : "",
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim() || saving) return;
    if (!legacyWeighted && (!validDecimal(draft.quantity, 3) || parseNumber(draft.quantity) <= 0)) {
      setFormError("Informe uma quantidade maior que zero (até 3 casas decimais)."); return;
    }
    if (!legacyWeighted && draft.unitPrice.trim() && !validDecimal(draft.unitPrice, 2)) {
      setFormError("Informe um valor unitário válido (até 2 casas decimais)."); return;
    }
    setSaving(true);
    setFormError("");
    try { await onSave(draft); }
    catch (error) { setFormError(error instanceof Error ? error.message : "Não foi possível salvar."); }
    finally { setSaving(false); }
  };
  return (
    <S.AddForm onSubmit={submit}>
      <label className="product-field"><span>Produto</span><S.TextInput autoFocus placeholder="Ex.: Alcatra" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required maxLength={160} /></label>
      <label className="quantity-field"><span>Quantidade</span><S.TextInput inputMode="decimal" placeholder="1,5" value={draft.quantity} disabled={legacyWeighted} onChange={(e) => setDraft({ ...draft, quantity: e.target.value })} required /></label>
      <label className="unit-field"><span>Unidade</span><S.Select value={draft.unit} disabled={legacyWeighted} onChange={(e) => setDraft({ ...draft, unit: e.target.value })}>
        {!["un", "kg"].includes(draft.unit) && <option value={draft.unit} disabled>{draft.unit} (anterior)</option>}
        <option value="un">Unidade (un)</option><option value="kg">Quilograma (kg)</option>
      </S.Select></label>
      <label className="price-field"><span>Valor unitário</span><S.TextInput inputMode="decimal" placeholder="0,00" value={draft.unitPrice} disabled={legacyWeighted} onChange={(e) => setDraft({ ...draft, unitPrice: e.target.value })} /></label>
      <div className="form-actions">
        <S.PrimaryButton type="submit" disabled={saving}><Check size={18}/>{saving ? "Salvando..." : item ? "Salvar" : "Adicionar"}</S.PrimaryButton>
        <S.IconButton type="button" aria-label="Cancelar" onClick={onCancel}><X size={19}/></S.IconButton>
      </div>
      {legacyWeighted && <small className="form-note">Pesagens antigas preservadas. Neste registro, apenas o nome pode ser editado.</small>}
      {formError && <S.ErrorNotice role="alert">{formError}</S.ErrorNotice>}
    </S.AddForm>
  );
}

function PurchaseTotal({ purchase, onFinish }: { purchase: Purchase; onFinish: () => void }) {
  const storageKey = BUDGET_PREFIX + purchase.id;
  const [budget, setBudget] = useState(() => {
    try { return localStorage.getItem(storageKey) ?? ""; } catch { return ""; }
  });
  useEffect(() => {
    const sync = (event: StorageEvent) => { if (event.key === storageKey) setBudget(event.newValue ?? ""); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [storageKey]);
  const valid = budget.trim() === "" || validDecimal(budget, 2);
  const limit = valid && budget.trim() !== "" ? parseNumber(budget) : null;
  const status = budgetState(purchase.total, limit);
  const update = (value: string) => {
    setBudget(value);
    try {
      if (!value.trim()) localStorage.removeItem(storageKey);
      else if (validDecimal(value, 2)) localStorage.setItem(storageKey, value);
    } catch {}
  };
  return <S.TotalBar $alert={status.reached}>
    <div className="budget-field">
      <label htmlFor="purchase-budget">Valor disponível (R$)</label>
      <S.TextInput id="purchase-budget" inputMode="decimal" value={budget} placeholder="0,00" disabled={purchase.status === "finished"} onChange={(e) => update(e.target.value)} aria-invalid={!valid}/>
      {!valid && <small role="alert">Informe um valor válido.</small>}
    </div>
    <div className="purchase-total"><span>Total da compra</span><strong>{money(purchase.total)}</strong></div>
    {purchase.status === "active" && <S.FinishButton onClick={onFinish} disabled={!purchase.items.length}><CheckCircle2 size={19}/> Finalizar compra</S.FinishButton>}
    {limit !== null && <div className="budget-status" role={status.reached ? "alert" : "status"}>{status.reached && <AlertTriangle size={18}/>}
      {status.exceeded ? `Orçamento ultrapassado em ${money(status.difference)}` : status.reached ? "Limite do orçamento atingido" : `Ainda disponível: ${money(status.difference)}`}
    </div>}
  </S.TotalBar>;
}

function ProductRow({ item, active, onToggle, onEdit, onDelete }: {
  item: PurchaseItem; active: boolean; onToggle: () => void; onEdit: () => void; onDelete: () => void;
}) {
  const weighted = item.purchaseMode === "weighted";
  const quantity = weighted ? itemWeight(item) : item.quantity;
  const unit = weighted ? "kg" : item.unit;
  const unitPrice = weighted ? (quantity > 0 ? itemValue(item) / quantity : 0) : item.unitPrice;
  return <S.ProductRow $picked={item.picked}>
    <S.CheckButton $checked={item.picked} aria-label={item.picked ? "Desmarcar " + item.name : "Marcar " + item.name + " como pego"} aria-pressed={item.picked} disabled={!active} onClick={onToggle}>{item.picked && <Check size={20}/>}</S.CheckButton>
    <div className="item-name">{item.name}{weighted && <small>{item.weighings.length} pesagem(ns) anterior(es)</small>}</div>
    <div className="item-quantity"><small>Quantidade</small>{decimal(quantity)} {unit}</div>
    <div className="item-price"><small>Valor unitário</small>{money(unitPrice)}<span>/{unit}</span></div>
    <div className="item-total"><small>Total</small><strong>{money(itemValue(item))}</strong></div>
    {active && <div className="item-actions"><S.IconButton aria-label={`Editar ${item.name}`} onClick={onEdit}><Pencil size={17}/></S.IconButton><S.IconButton $danger aria-label={`Excluir ${item.name}`} onClick={onDelete}><Trash2 size={17}/></S.IconButton></div>}
  </S.ProductRow>;
}

export default function ShoppingApp() {
  const [view, setView] = useState<"current" | "history">("current");
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [summaries, setSummaries] = useState<PurchaseSummary[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [query, setQuery] = useState("");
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
    const localRefresh = () => { if (!busy.current && !document.hidden && !adding && !editingId && view === "current") void refresh(purchase?.id, true); };
    const timer = window.setInterval(localRefresh, 12000);
    window.addEventListener("storage", localRefresh);
    window.addEventListener("lista-facil-atualizada", localRefresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", localRefresh);
      window.removeEventListener("lista-facil-atualizada", localRefresh);
    };
  }, [purchase?.id, refresh, adding, editingId, view]);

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
      name: draft.name.trim(), category: "Geral", purchaseMode: "standard" as const,
      targetQuantity: 0, quantity: parseNumber(draft.quantity),
      unit: draft.unit, unitPrice: parseNumber(draft.unitPrice),
    };
    if (!USE_DATABASE) {
      mutateDemo((purchases) => purchases.map((current) => current.id === purchase.id ? {
        ...current,
        items: [...current.items, {
          id: uid(), purchaseId: current.id, ...payload,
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
  };

  const updateItem = async (id: string, changes: Partial<PurchaseItem>) => {
    if (!purchase) return;
    const payload = changes;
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
    item.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(query.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase())
  ), [purchase, query]);
  const completed = useMemo(() => purchase?.items.filter((item) => item.picked).length ?? 0, [purchase]);

  if (loading) return <><S.GlobalStyle /><S.Loading>Preparando sua lista...</S.Loading></>;

  return (
    <S.Shell>
      <S.GlobalStyle />
      <S.Header><S.HeaderInner><S.Brand><S.BrandIcon><ShoppingBasket /></S.BrandIcon><div><h1>Lista Fácil</h1><span>Mercado</span></div></S.Brand><S.SyncBadge title={USE_DATABASE ? "Sincronização automática" : "Modo local de demonstração"}><RefreshCw className={syncing ? "spin" : ""} /><span>{USE_DATABASE ? (error ? "Sem conexão" : syncing ? "Sincronizando" : "Sincronizado") : "Teste local"}</span></S.SyncBadge></S.HeaderInner></S.Header>
      <S.Main>
        <S.Navigation aria-label="Navegação principal"><S.NavButton $active={view === "current"} onClick={() => { viewRef.current = "current"; setView("current"); setQuery(""); setAdding(false); setEditingId(null); void refresh(); }}><ListChecks size={16} /> Lista atual</S.NavButton><S.NavButton $active={view === "history"} onClick={() => { viewRef.current = "history"; setView("history"); setAdding(false); setEditingId(null); void refresh(undefined, true); }}><History size={16} /> Histórico</S.NavButton></S.Navigation>
        {!USE_DATABASE && <S.Notice>Modo de demonstração: os dados estão somente neste navegador.</S.Notice>}
        {error && <S.ErrorNotice role="alert">{error} <button type="button" onClick={() => void refresh(purchase?.id)}>Tentar novamente</button></S.ErrorNotice>}
        {view === "history" ? (
          <HistoryView summaries={summaries.filter((item) => item.status === "finished")} onOpen={(id) => { setView("current"); setQuery(""); void refresh(id); }} onStart={() => void perform(startPurchase)} />
        ) : purchase ? (
          <>
            <S.PurchaseHead><div><h2>{purchase.status === "active" ? "Compra atual" : "Compra finalizada"}</h2><p>{dateLabel(purchase.purchaseDate)} · {completed} de {purchase.items.length} pegos</p></div>{purchase.status === "active" && <S.SecondaryButton onClick={() => void refresh(purchase.id)}><RefreshCw /> Atualizar</S.SecondaryButton>}</S.PurchaseHead>
            <div className="list-toolbar">
              <div className="search-box"><Search size={19}/><S.TextInput placeholder="Buscar produto" aria-label="Buscar produto" value={query} onChange={(e) => setQuery(e.target.value)} />{query && <S.IconButton aria-label="Limpar busca" onClick={() => setQuery("")}><X size={17}/></S.IconButton>}</div>
              {purchase.status === "active" && <S.PrimaryButton onClick={() => { setAdding(!adding); setEditingId(null); }}><Plus size={19}/> {adding ? "Fechar cadastro" : "Adicionar produto"}</S.PrimaryButton>}
            </div>
            <S.Panel>
              {adding && purchase.status === "active" && <ItemForm onSave={addItem} onCancel={() => setAdding(false)}/>}
              {purchase.items.length === 0 ? <S.Empty><ShoppingBasket size={36}/><h3>Sua lista está vazia</h3><p>Adicione o primeiro produto da compra.</p></S.Empty> : visibleItems.length === 0 ? <S.Empty><Search size={32}/><h3>Nenhum produto encontrado</h3></S.Empty> : (
                <div className="product-list">
                  <S.ListHeader $active={purchase.status === "active"}><span></span><span>Produto</span><span>Quantidade</span><span>Valor unitário</span><span>Total</span>{purchase.status === "active" && <span>Ações</span>}</S.ListHeader>
                  {visibleItems.map((item) => <div className="product-entry" key={item.id}>
                    <ProductRow item={item} active={purchase.status === "active"} onToggle={() => void perform(() => updateItem(item.id, { picked: !item.picked }))} onEdit={() => { setEditingId(editingId === item.id ? null : item.id); setAdding(false); }} onDelete={() => void perform(() => deleteItem(item.id))}/>
                    {editingId === item.id && <ItemForm item={item} key={item.id} onSave={(draft) => updateItem(item.id, item.purchaseMode === "weighted" ? {name: draft.name.trim()} : {name: draft.name.trim(), quantity: parseNumber(draft.quantity), unit: draft.unit, unitPrice: parseNumber(draft.unitPrice)})} onCancel={() => setEditingId(null)}/>}
                  </div>)}
                </div>
              )}
            </S.Panel>
            <PurchaseTotal key={purchase.id} purchase={purchase} onFinish={() => void perform(finishPurchase)}/>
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


