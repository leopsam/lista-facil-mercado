"use client";

import styled, { createGlobalStyle, css } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  :root { color-scheme: dark; --surface: #17251e; --accent: #52e1a2; --text: #edf7f1; --muted: #a1b7aa; }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { -webkit-font-smoothing: antialiased; }
  button:focus-visible, input:focus-visible, select:focus-visible, [tabindex]:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  button:disabled { opacity: .55; cursor: not-allowed; }
  button { touch-action: manipulation; }
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .add-toolbar { margin: 0 0 1rem; }
  .add-toolbar button { width: 100%; font-size: 1rem; min-height: 3.15rem; }
  .form-panel { margin-bottom: 1rem; }
  .progress-summary { display: flex; justify-content: space-between; align-items: center; color: var(--muted); gap: .5rem; font-size: .86rem; }
  .progress-summary strong { color: var(--accent); }
  .search-box { display: flex; align-items: center; gap: .6rem; color: var(--muted); margin: 1rem 0 .65rem; }
  .search-box input { flex: 1; min-width: 0; }
  .filter-tabs, .mode-choice { display: flex; gap: .35rem; padding: .3rem; background: #0b1711; border: 1px solid #2c4437; border-radius: .8rem; }
  .filter-tabs { margin-bottom: 1.25rem; }
  .filter-tabs button, .mode-choice button { min-width: 0; flex: 1; display: inline-flex; justify-content: center; align-items: center; gap: .35rem; min-height: 44px; padding: .5rem .25rem; font-size: .8rem; border: 0; border-radius: .55rem; background: transparent; color: var(--muted); font-weight: 650; cursor: pointer; overflow-wrap: anywhere; }
  .filter-tabs button[aria-pressed=true], .mode-choice button[aria-pressed=true] { background: #264538; color: #aaf5d0; }
  .category-list { display: grid; gap: 1.2rem; }
  .category-group > h3 { display: flex; align-items: center; gap: .5rem; color: #b0c7b9; font-size: .9rem; margin: 0 0 .65rem; }
  .category-group > h3 span { color: var(--muted); font-size: .72rem; background: #23372c; padding: .18rem .45rem; border-radius: 1rem; }
  .product-grid { display: grid; grid-template-columns: minmax(0,1fr); gap: .75rem; }
  .product-price { align-self: center; color: var(--accent); font-weight: 750; font-size: 1rem; white-space: nowrap; }
  .card-actions { display: flex; justify-content: flex-end; gap: .5rem; margin-top: .65rem; }
  .card-actions button { min-height: 44px; }
  .full, .quantity-picker, .live-total, [role=alert] { grid-column: 1/-1; min-width: 0; }
  .quantity-picker { padding: .65rem; background: #101e17; border: 1px solid #2e4739; border-radius: .9rem; }
  .picker-heading { display: flex; justify-content: space-between; gap: .5rem; align-items: center; color: var(--muted); font-size: .85rem; }
  .picker-heading strong { color: var(--accent); font-size: 1rem; white-space: nowrap; }
  .wheels { display: flex; align-items: stretch; justify-content: center; gap: .35rem; margin-top: .6rem; }
  .wheel-column { flex: 1; min-width: 0; max-width: 9rem; text-align: center; }
  .wheel-label { display: block; margin-bottom: .25rem; color: var(--muted); font-size: .65rem; overflow-wrap: anywhere; }
  .wheel-frame { position: relative; border: 1px solid #2e4739; border-radius: .65rem; overflow: hidden; }
  .wheel-highlight { position: absolute; inset: 36px 0 auto; height: 36px; pointer-events: none; background: #264839; border-block: 1px solid #517d65; }
  .wheel { position: relative; height: 108px; padding-block: 36px; overflow-y: auto; scroll-snap-type: y mandatory; scrollbar-width: none; overscroll-behavior-y: contain; }
  .wheel::-webkit-scrollbar { display: none; }
  .wheel-option { height: 36px; display: grid; place-items: center; scroll-snap-align: center; cursor: pointer; color: #93ab9d; font-variant-numeric: tabular-nums; }
  .wheel-option.selected { color: #ecfff5; font-weight: 800; font-size: 1.17rem; }
  .wheel-steps { display: flex; gap: .3rem; margin-top: .35rem; }
  .wheel-steps button { flex: 1; min-width: 0; min-height: 36px; border: 1px solid #304b3c; border-radius: .45rem; color: var(--accent); background: #1c3025; cursor: pointer; font-size: 1.1rem; padding: 0; }
  .picker-help { display: block; margin-top: .45rem; color: var(--muted); line-height: 1.4; font-size: .76rem; }
  .live-total { display: flex; justify-content: space-between; align-items: center; gap: .5rem; padding: .8rem; color: #c8e2d3; background: #213d2e; border-radius: .7rem; }
  .live-total strong { color: var(--accent); font-size: 1.15rem; }
  @media (min-width: 50rem) { .product-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } .add-toolbar button { width: auto; } }
  @media (max-width: 23rem) { .product-price { font-size: .85rem; } .wheel-label { font-size: .58rem; } }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; } }
  html { background: #0b1210; }
  body { margin: 0; color: #edf7f1; font-family: Arial, Helvetica, sans-serif; }
  button, input, select { font: inherit; }
  button { -webkit-tap-highlight-color: transparent; }
`;

export const Shell = styled.div`
  min-height: 100vh;
  padding-bottom: 6rem;
`;

export const Header = styled.header`
  background: #12231c;
  color: #edf7f1;
  padding: 1rem;
  box-shadow: 0 4px 18px rgba(20, 73, 43, 0.18);
`;

export const HeaderInner = styled.div`
  width: min(72rem, 100%);
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
`;

export const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: .75rem;
  h1 { margin: 0; font-size: 1.2rem; line-height: 1.1; }
  span { display: block; margin-top: .22rem; color: #9dbbad; font-size: .78rem; }
`;

export const BrandIcon = styled.div`
  width: 2.7rem;
  height: 2.7rem;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border-radius: .85rem;
  background: #1d3529;
  color: #52e1a2;
`;

export const SyncBadge = styled.div`
  display: flex;
  align-items: center;
  gap: .4rem;
  padding: .45rem .65rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, .13);
  font-size: .75rem;
  white-space: nowrap;
  svg { width: .85rem; height: .85rem; }
  @media (max-width: 28rem) { span { display: none; } }
`;

export const Main = styled.main`
  width: min(64rem, calc(100% - 1.5rem));
  margin: 1.5rem auto 0;
`;

export const Navigation = styled.nav`
  display: flex;
  gap: .35rem;
  width: 100%;
  padding: .3rem;
  margin-bottom: 1.25rem;
  background: #263b31;
  border-radius: .8rem;
`;

export const NavButton = styled.button<{ $active: boolean }>`
  border: 0;
  border-radius: .6rem;
  flex: 1; display: flex; align-items: center; justify-content: center; gap: .4rem; min-height: 44px;
  padding: .65rem 1rem;
  color: #a4beb0;
  background: transparent;
  cursor: pointer;
  ${({ $active }) => $active && css`
    color: #edf7f1;
    background: var(--surface);
    box-shadow: 0 1px 4px rgba(32, 54, 42, .12);
    font-weight: 700;
  `}
`;

export const PurchaseHead = styled.section`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
  h2 { margin: 0 0 .3rem; font-size: clamp(1.45rem, 4vw, 2rem); }
  p { margin: 0; color: #a1b7aa; }
  @media (max-width: 38rem) { align-items: flex-start; flex-direction: column; }
`;

const buttonBase = css`
  min-height: 2.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .45rem;
  border: 0;
  border-radius: .7rem;
  padding: .65rem .9rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform .15s ease, background .15s ease;
  &:active { transform: scale(.98); }
  &:disabled { cursor: not-allowed; opacity: .55; }
  svg { width: 1.05rem; height: 1.05rem; }
`;

export const PrimaryButton = styled.button`
  ${buttonBase}
  color: var(--surface);
  background: #52e1a2;
  color: #082117;
  &:hover { background: #7befb9; }
`;

export const SecondaryButton = styled.button`
  ${buttonBase}
  color: #b8e9d2;
  background: #22382e;
  &:hover { background: #2b493a; }
`;

export const DangerButton = styled.button`
  ${buttonBase}
  min-height: 2.5rem;
  color: #ff9d9d;
  background: #382326;
`;

export const Panel = styled.section`
  overflow: hidden;
  border: 1px solid #294035;
  border-radius: 1rem;
  background: var(--surface);
  box-shadow: 0 8px 30px rgba(37, 70, 49, .07);
`;

export const DesktopTable = styled.div`
  @media (max-width: 48rem) { display: none; }
`;

export const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 3.5rem minmax(12rem, 1fr) 7.5rem 7rem 9rem 9rem 6.5rem;
  gap: .6rem;
  align-items: center;
  padding: .75rem 1rem;
  color: #a1b7aa;
  background: #17251e;
  border-bottom: 1px solid #293b32;
  font-size: .8rem;
  font-weight: 700;
`;

export const TableRow = styled.div<{ $picked?: boolean }>`
  display: grid;
  grid-template-columns: 3.5rem minmax(12rem, 1fr) 7.5rem 7rem 9rem 9rem 6.5rem;
  gap: .6rem;
  align-items: center;
  min-height: 4.5rem;
  padding: .7rem 1rem;
  border-bottom: 1px solid #263a30;
  background: ${({ $picked }) => $picked ? "#142e23" : "var(--surface)"};
`;

export const MobileList = styled.div`
  display: none;
  @media (max-width: 48rem) { display: block; }
`;

export const MobileCard = styled.article<{ $picked?: boolean }>`
  padding: .85rem; min-width: 0; border: 1px solid #294234; border-radius: 1rem;
  background: ${({ $picked }) => $picked ? "#142e23" : "var(--surface)"};

`;

export const MobileTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: .55rem; align-items: center;
  margin-bottom: .35rem;
`;

export const MobileProduct = styled.div`
  flex: 1;
  min-width: 0;
  strong { display: block; overflow-wrap: anywhere; font-size: 1.05rem; }
  small { display: block; margin-top: .3rem; color: #a1b7aa; }
`;

export const MobileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: .65rem;
  div { min-width: 0; }
  span { display: block; margin-bottom: .18rem; color: #9cb3a5; font-size: .72rem; }
  strong { font-size: .92rem; }
`;

export const MetaLine = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: .3rem;
  margin-top: .3rem;
`;

export const MetaBadge = styled.span`
  display: inline-flex !important;
  width: fit-content;
  margin: 0 !important;
  padding: .18rem .45rem;
  border-radius: 999px;
  color: #a9e8c9 !important;
  background: #233b30;
  font-size: .68rem !important;
  font-weight: 700;
`;

export const RowActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: .3rem;
`;

export const IconButton = styled.button<{ $danger?: boolean }>`
  width: 2.75rem;
  height: 2.75rem; flex: 0 0 auto;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: .65rem;
  color: ${({ $danger }) => $danger ? "#ff9d9d" : "#bee9d2"};
  background: ${({ $danger }) => $danger ? "#382326" : "#263c31"};
  cursor: pointer;
  &:disabled { cursor: not-allowed; opacity: .55; }
  svg { width: 1rem; height: 1rem; }
`;

export const CheckButton = styled.button<{ $checked: boolean }>`
  width: 2.75rem;
  height: 2.75rem; flex: 0 0 auto;
  display: grid;
  place-items: center;
  border: 2px solid ${({ $checked }) => $checked ? "#52e1a2" : "#466354"};
  border-radius: .7rem;
  color: #082117;
  background: ${({ $checked }) => $checked ? "#52e1a2" : "var(--surface)"};
  cursor: pointer;
  &:disabled { cursor: not-allowed; opacity: .7; }
  svg { width: 1.25rem; height: 1.25rem; }
`;

export const TextInput = styled.input`
  width: 100%;
  min-height: 2.85rem; font-size: 16px;
  border: 1px solid #3a5045;
  border-radius: .6rem;
  padding: .55rem .65rem;
  color: #edf7f1;
  background: var(--surface);
  outline: none;
  &:focus { border-color: #52e1a2; box-shadow: 0 0 0 3px rgba(35, 124, 72, .12); }
`;

export const Select = styled.select`
  ${TextInput}
`;

export const AddForm = styled.form`
  display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: .75rem; align-items: end;
  padding: .9rem; background: #17271f; border-radius: .8rem; margin-top: .5rem;
  label { color: #a8c0b1; font-size: .8rem; font-weight: 700; min-width: 0; }
  label > span { display: block; margin-bottom: .35rem; }
  ${RowActions} { grid-column: 1 / -1; }
  ${RowActions} > button:first-child { flex: 1; }
`;

export const AddArea = styled.div`
  padding: 1rem;
  border-top: 1px solid #293b32;
  button { width: 100%; }
`;

export const WeighingDetail = styled.div`
  padding: .85rem 1rem 1rem;
  border-bottom: 1px solid #2b4034;
  background: #101d17;
  > button { width: 100%; margin-top: .7rem; }
  @media (max-width: 48rem) {
    margin: .75rem -.25rem 0;
    padding: .8rem;
    border: 1px solid #2a4135;
    border-radius: .8rem;
  }
`;

export const WeightStats = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: .75rem;
  div { min-width: 0; }
  span { display: block; margin-bottom: .2rem; color: #9db3a6; font-size: .72rem; }
  strong { display: block; overflow-wrap: anywhere; font-size: .9rem; }
  @media (max-width: 34rem) { grid-template-columns: 1fr 1fr; div:first-child { grid-column: 1 / -1; } }
`;

export const ProgressTrack = styled.div`
  height: .45rem;
  margin-top: .7rem;
  overflow: hidden;
  border-radius: 999px;
  background: #2a4135;
`;

export const ProgressBar = styled.div`
  height: 100%;
  border-radius: inherit;
  background: #52e1a2;
  transition: width .2s ease;
`;

export const WeighingList = styled.div`
  display: grid;
  gap: .45rem;
  margin-top: .75rem;
`;

export const WeighingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .75rem;
  padding: .55rem .65rem;
  border: 1px solid #263b31;
  border-radius: .65rem;
  background: var(--surface);
  strong { display: block; font-size: .8rem; }
  span { display: block; margin-top: .15rem; color: #9fb8aa; font-size: .75rem; }
  ${IconButton} { width: 2.15rem; height: 2.15rem; flex: 0 0 auto; }
`;

export const WeighingForm = styled(AddForm)`
  padding: .65rem;
  background: #14251c;
  > div:first-child strong { display: block; overflow-wrap: anywhere; }
  > div:first-child small { display: block; margin-top: .2rem; color: #a1b7aa; line-height: 1.3; }
`;

export const TotalBar = styled.section`
  position: sticky;
  bottom: max(.65rem, env(safe-area-inset-bottom)); z-index: 4; border: 1px solid #355a46;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1rem;
  padding: 1rem 1.25rem;
  color: #edf7f1;
  background: #173428;
  border-radius: 1rem;
  box-shadow: 0 10px 28px rgba(17, 55, 34, .25);
  span { display: block; color: #add6c0; font-size: .78rem; }
  strong { font-size: clamp(1.35rem, 5vw, 2rem); }
  small { display: block; color: #add6c0; font-size: .73rem; }
  @media (max-width: 34rem) { padding: .8rem; gap: .45rem; button { font-size: .8rem; max-width: 45%; } }
`;

export const Empty = styled.div`
  padding: 3rem 1rem;
  text-align: center;
  color: #a1b7aa;
  svg { width: 2.8rem; height: 2.8rem; margin-bottom: .6rem; color: #70b696; }
  h3 { margin: 0 0 .4rem; color: #e2f4ea; }
  p { margin: 0; }
`;

export const HistoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(17rem, 100%), 1fr));
  gap: 1rem;
`;

export const HistoryCard = styled.button`
  display: block;
  width: 100%;
  border: 1px solid #294035;
  border-radius: 1rem;
  padding: 1.1rem;
  color: #edf7f1;
  background: var(--surface);
  text-align: left;
  cursor: pointer;
  box-shadow: 0 5px 18px rgba(37, 70, 49, .06);
  h3 { margin: 0 0 .9rem; font-size: 1.05rem; }
  div { display: flex; justify-content: space-between; margin-top: .45rem; color: #a1b7aa; }
  strong { color: #edf7f1; }
`;

export const Notice = styled.div`
  margin-bottom: 1rem;
  padding: .75rem 1rem;
  border: 1px solid #76652e;
  border-radius: .75rem;
  color: #f4d98c;
  background: #2d281b;
  font-size: .86rem;
`;

export const ErrorNotice = styled(Notice)`
  border-color: #81474b;
  color: #ffc1c1;
  background: #382326;
`;

export const Loading = styled.div`
  padding: 4rem 1rem;
  color: #a1b7aa;
  text-align: center;
`;

