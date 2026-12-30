"use client";

import styled, { createGlobalStyle, css } from "styled-components";

const line = "#30343e";
const surface = "#191c24";
const muted = "#a6adbd";
const text = "#f0f2f6";
const blue = "#718df6";
const green = "#53c594";

export const GlobalStyle = createGlobalStyle`
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  html { background: #101218; }
  body { margin: 0; color: ${text}; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
  button, input, select { font: inherit; }
  button { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
  button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid ${blue}; outline-offset: 3px; }
  button:disabled { opacity: .5; cursor: not-allowed; }
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .list-toolbar { display: grid; grid-template-columns: minmax(0,1fr) auto; gap: .75rem; align-items: center; margin-bottom: 1rem; }
  .search-box { display: grid; grid-template-columns: auto minmax(0,1fr); align-items: center; gap: .6rem; padding: 0 .8rem; border: 1px solid ${line}; border-radius: 10px; background: ${surface}; color: ${muted}; }
  .search-box:has(button) { grid-template-columns: auto minmax(0,1fr) auto; }
  .search-box input { border: none; background: transparent; padding-inline: 0; min-height: 46px; }
  .search-box button { border: none; background: transparent; width: 36px; height: 36px; }
  .product-list { display: block; }
  .product-entry + .product-entry { border-top: 1px solid ${line}; }
  @media (max-width: 37rem) {
    .list-toolbar { grid-template-columns: minmax(0, 1fr); gap: .55rem; }
    .list-toolbar > button { width: 100%; }
  }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
`;

export const Shell = styled.div`
  min-height: 100vh; min-height: 100dvh; padding-bottom: max(1rem, env(safe-area-inset-bottom));
`;
export const Header = styled.header`
  background: #151820; border-bottom: 1px solid ${line}; padding: .8rem 1rem;
`;
export const HeaderInner = styled.div`
  max-width: 68rem; margin: auto; display: flex; justify-content: space-between; align-items: center; gap: .65rem;
`;
export const Brand = styled.div`
  display: flex; align-items: center; gap: .65rem; min-width: 0;
  h1 { font-size: 1.05rem; margin: 0; letter-spacing: -.03em; }
  span { font-size: .75rem; color: ${muted}; }
`;
export const BrandIcon = styled.div`
  height: 42px; width: 42px; flex: 0 0 42px; display: grid; place-items: center; background: #252d47; color: #9db2ff; border-radius: 12px;
`;
export const SyncBadge = styled.div`
  display: flex; align-items: center; gap: .35rem; padding: .45rem .65rem; color: ${muted}; font-size: .7rem; border: 1px solid ${line}; border-radius: 99px;
  svg { color: ${green}; width: 14px; height: 14px; flex-shrink: 0; }
  @media (max-width: 23rem) { span { display: none; } }
`;
export const Main = styled.main`
  width: min(68rem, calc(100% - 2rem)); margin: 1.25rem auto;
  @media (max-width: 37rem) { width: calc(100% - 1.25rem); margin: .9rem auto; }
`;
export const Navigation = styled.nav`
  display: grid; grid-template-columns: 1fr 1fr; gap: .25rem; border-bottom: 1px solid ${line}; margin-bottom: 1.35rem;
`;
export const NavButton = styled.button<{ $active: boolean }>`
  display: flex; justify-content: center; align-items: center; gap: .45rem; color: ${({$active}) => $active ? "#a7baff" : muted}; border: 0; border-bottom: 2px solid ${({$active}) => $active ? blue : "transparent"}; min-height: 46px; padding: .6rem; background: transparent; cursor: pointer; font-weight: 650;
`;
export const PurchaseHead = styled.section`
  display: flex; align-items: center; justify-content: space-between; gap: .75rem; margin-bottom: 1rem;
  h2 { margin: 0; font-size: clamp(1.35rem, 4vw, 1.8rem); letter-spacing: -.035em; }
  p { color: ${muted}; margin: .25rem 0 0; font-size: .8rem; overflow-wrap: anywhere; }
  > div { min-width: 0; }
`;
const buttonBase = css`
  display: inline-flex; justify-content: center; align-items: center; gap: .45rem; min-height: 46px; border-radius: 9px; border: 1px solid transparent; padding: .65rem .9rem; font-weight: 650; font-size: .9rem; cursor: pointer; white-space: nowrap;
  svg { width: 18px; height: 18px; flex-shrink: 0; }
  &:not(:disabled):active { transform: translateY(1px); }
`;
export const PrimaryButton = styled.button`
  ${buttonBase}; background: #708af0; color: #10182c;
  &:hover:not(:disabled) { background: #91a5ff; }
`;
export const SecondaryButton = styled.button`
  ${buttonBase}; background: #222630; border-color: ${line}; color: #d6dbe5;
  &:hover:not(:disabled) { background: #303644; }
  @media (max-width: 25rem) { font-size: .75rem; padding-inline: .55rem; }
`;
export const FinishButton = styled.button`
  ${buttonBase}; background: #224039; color: #a1ebca; border-color: #365f51;
  &:hover:not(:disabled) { background: #30574b; }
`;
export const IconButton = styled.button<{ $danger?: boolean }>`
  display: grid; place-items: center; flex: 0 0 auto; width: 42px; height: 42px; border: 1px solid ${({$danger}) => $danger ? "#55343d" : line}; border-radius: 9px; background: ${({$danger}) => $danger ? "#2c2028" : "#242936"}; color: ${({$danger}) => $danger ? "#f598a8" : "#c7d0e9"}; cursor: pointer;
  &:hover:not(:disabled) { filter: brightness(1.2); }
`;
export const CheckButton = styled.button<{ $checked: boolean }>`
  display: grid; place-items: center; width: 38px; height: 38px; border: 2px solid ${({$checked}) => $checked ? green : "#626a7b"}; color: #11271e; background: ${({$checked}) => $checked ? green : "transparent"}; border-radius: 9px; cursor: pointer;
  &:disabled { opacity: .85; }
`;
export const TextInput = styled.input`
  display: block; width: 100%; min-width: 0; min-height: 46px; color: ${text}; background: #11141b; border: 1px solid #3a3f4c; border-radius: 8px; padding: .6rem .7rem; font-size: 16px;
  &::placeholder { color: #747d8f; }
  &[aria-invalid="true"] { border-color: #f598a8; }
  &:disabled { opacity: .65; cursor: not-allowed; }
`;
export const Select = styled.select`
  display: block; width: 100%; min-width: 0; min-height: 46px; color: ${text}; background: #11141b; border: 1px solid #3a3f4c; border-radius: 8px; padding: .6rem .45rem; font-size: 16px;
`;
export const Panel = styled.section`
  border: 1px solid ${line}; border-radius: 12px; background: ${surface}; overflow: hidden;
`;
const columns = "42px minmax(0, 2.2fr) minmax(80px,.83fr) minmax(105px,1fr) minmax(95px,.9fr) 94px";
const readColumns = "42px minmax(0,2.2fr) minmax(80px,.83fr) minmax(105px,1fr) minmax(95px,.9fr)";
export const ListHeader = styled.div<{ $active: boolean }>`
  display: grid; grid-template-columns: ${({$active}) => $active ? columns : readColumns}; align-items: center; gap: .7rem; color: ${muted}; background: #151821; font-size: .72rem; font-weight: 650; padding: .8rem 1rem; border-bottom: 1px solid ${line};
  @media(max-width: 48rem) { display:none; }
`;
export const ProductRow = styled.article<{ $picked: boolean }>`
  display: grid; grid-template-columns: ${columns}; grid-template-areas: "check name quantity price total actions"; align-items: center; gap: .7rem; padding: .85rem 1rem; min-width: 0; background: ${({$picked}) => $picked ? "#1b2228" : surface};
  &:not(:has(.item-actions)) { grid-template-columns: ${readColumns}; grid-template-areas: "check name quantity price total"; }
  > button { grid-area: check; }
  .item-name { grid-area: name; font-weight: 650; min-width: 0; overflow-wrap: anywhere; ${({$picked}) => $picked ? "color: #a5b3ac; text-decoration: line-through;" : ""} }
  .item-quantity { grid-area: quantity; }
  .item-price { grid-area: price; }
  .item-total { grid-area: total; min-width:0; }
  .item-actions { grid-area: actions; display: grid; grid-template-columns: 42px 42px; gap: 6px; }
  .item-quantity, .item-price, .item-total { color: #dbe0eb; font-size: .87rem; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .item-price span { color: ${muted}; font-size: .75rem; }
  small { display: none; }
  .item-name small { display: block; font-size: .7rem; font-weight: 400; color: ${muted}; margin-top: .2rem; }
  @media(max-width: 48rem) {
    grid-template-columns: 42px minmax(0,1fr) minmax(0,1fr) 94px;
    grid-template-areas: "check name name total" ". quantity price actions"; gap: .5rem .55rem; padding: .75rem;
    &:not(:has(.item-actions)) { grid-template-columns: 42px minmax(0,1fr) minmax(0,1fr) 94px; grid-template-areas: "check name name total" ". quantity price price"; }
    .item-total { text-align: right; }
    .item-quantity small, .item-price small { display: block; font-size: .67rem; color: ${muted}; margin-bottom: .1rem; }
  }
  @media(max-width: 24rem) {
    grid-template-columns: 38px minmax(0,1fr) minmax(0,1fr) 84px; padding: .65rem; gap: .5rem .35rem;
    .item-actions { grid-template-columns: 40px 40px; gap: 4px; }
    .item-actions button { width: 40px; height: 40px; }
    &:not(:has(.item-actions)) { grid-template-columns: 38px minmax(0,1fr) minmax(0,1fr) 84px; }
    .item-quantity, .item-price { font-size: .8rem; }
  }
`;
export const AddForm = styled.form`
  display:grid; grid-template-columns:minmax(0,2fr) minmax(80px,.85fr) minmax(120px,1fr) minmax(100px,1fr) auto; gap:.7rem; align-items:end; padding:1rem; background:#1d222c; border-bottom:1px solid ${line};
  label { min-width:0; }
  label span { display:block; font-size:.76rem; color:#c1c7d5; font-weight:600; margin:0 0 .3rem; }
  .form-actions { display:flex; align-items:center; gap:.4rem; }
  .form-actions > button:first-child { flex:1; }
  .form-note, [role="alert"] { grid-column:1/-1; }
  @media(max-width: 54rem) {
    grid-template-columns: 1fr 1fr 1fr;
    .product-field { grid-column:1/-1; }
    .form-actions { grid-column:1/-1; }
  }
  @media(max-width: 37rem) {
    padding:.8rem; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:.7rem .6rem;
    .price-field { grid-column:1/-1; }
  }
`;
export const TotalBar = styled.section<{ $alert: boolean }>`
  position:sticky; bottom:max(.5rem, env(safe-area-inset-bottom)); z-index:5; display:grid; grid-template-columns:minmax(150px,1fr) minmax(130px,1fr) auto; gap:.7rem 1rem; align-items:center; margin-top:1rem; padding:.9rem 1rem; background:${({$alert}) => $alert ? "#2b2029" : "#20242f"}; border:1px solid ${({$alert}) => $alert ? "#b55b70" : "#3a4253"}; border-radius:12px; box-shadow:0 8px 30px #0008;
  .budget-field label, .purchase-total span { display:block; font-size:.74rem; font-weight:600; color:${muted}; margin-bottom:.25rem; }
  .budget-field input { max-width: 13rem; }
  .budget-field small { display:block; color:#ffb0bc; font-size:.7rem; }
  .purchase-total strong { font-size:clamp(1.35rem, 4vw, 2rem); letter-spacing:-.045em; font-variant-numeric:tabular-nums; color:${({$alert}) => $alert ? "#ff9bac" : text}; overflow-wrap:anywhere; }
  .budget-status { grid-column:1/-1; display:flex; align-items:center; gap:.45rem; font-size:.82rem; font-weight:650; color:${({$alert}) => $alert ? "#ffadb9" : "#a9d5ba"}; }
  @media(max-width: 37rem) {
    grid-template-columns:minmax(0,1fr) minmax(0,1fr); padding:.7rem; gap:.55rem .75rem;
    > button { grid-column:1/-1; min-height:42px; grid-row:3; }
    .budget-status { grid-row:2; line-height:1.3; }
    .purchase-total { text-align:right; }
  }
`;
export const Empty = styled.div`
  text-align:center; color:${muted}; padding:2.4rem 1rem;
  svg { color:#8796b3; margin-bottom:.45rem; }
  h3 { margin:.25rem 0; color:${text}; font-size:1.05rem; }
  p { margin:.35rem 0 0; font-size:.85rem; }
`;
export const HistoryGrid = styled.div`
  display:grid; grid-template-columns:minmax(0,1fr); gap:.65rem;
`;
export const HistoryCard = styled.button`
  display:block; width:100%; text-align:left; background:${surface}; color:${text}; border:1px solid ${line}; border-radius:10px; padding:1rem; cursor:pointer;
  h3 { font-size:1rem; margin:0 0 .55rem; }
  div { display:flex; justify-content:space-between; gap:1rem; font-size:.85rem; color:${muted}; margin:.25rem 0; }
  strong { color:${text}; }
`;
export const Notice = styled.div`
  padding:.8rem 1rem; color:#dbc98c; background:#2a281f; border:1px solid #5c5131; border-radius:9px; margin-bottom:.8rem; font-size:.85rem;
`;
export const ErrorNotice = styled.div`
  padding:.8rem; border:1px solid #824957; border-radius:8px; color:#ffb1bd; background:#332229; margin:.5rem 0; font-size:.85rem;
  button { background:transparent; color:inherit; border:0; text-decoration:underline; cursor:pointer; }
`;
export const Loading = styled.div`
  padding:3rem 1rem; text-align:center; color:${muted};
`;
