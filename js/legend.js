import { formatCurrency } from "./utils/money.js";
export function renderLegend(e) {
  const legend = document.querySelector(".legend");

  const foodTotal = e.reduce((sum, e) => {
    return sum + (e.cat === "Food" ? e.amount : 0.0);
  }, 0);

  const transportTotal = e.reduce((sum, e) => {
    return sum + (e.cat === "Transport" ? e.amount : 0);
  }, 0);

  const billsTotal = e.reduce((sum, e) => {
    return sum + (e.cat === "Bills" ? e.amount : 0);
  }, 0);

  const otherTotal = e.reduce((sum, e) => {
    return sum + (e.cat === "Other" ? e.amount : 0);
  }, 0);

  legend.innerHTML = `
        <li><i class="food"></i>Food<b>${formatCurrency(foodTotal)}</b></li>
        <li><i class="transport"></i>Transport<b>${formatCurrency(transportTotal)}</b></li>
        <li><i class="bills"></i>Bills<b>${formatCurrency(billsTotal)}</b></li>
        <li><i class="other"></i>Other<b>${formatCurrency(otherTotal)}</b></li>
`;
}
