import dayjs from "https://unpkg.com/dayjs@1.11.10/esm/index.js";
import { formatCurrency } from "./utils/money.js";
import { renderLegend } from "./legend.js";

const expenses = JSON.parse(localStorage.getItem("expenses")) || [];

const expenseBtn = document.querySelector("#submit");
let activeFilter = "All";

function renderPage() {
  const list = document.querySelector(".day");

  const visible =
    activeFilter === "All"
      ? expenses
      : expenses.filter((e) => e.cat === activeFilter);

  list.innerHTML = "";

  // 1. newest date first
  const sorted = [...visible].sort((a, b) => b.date.localeCompare(a.date));

  // 2. loop once, and start a new day section when the date changes
  let currentDate = "";
  console.log(sorted);
  const dayTotal = {};
  expenses.forEach((e) => {
    dayTotal[e.date] = (dayTotal[e.date] || 0) + e.amount;
  });

  sorted.forEach((e, i) => {
    if (e.date !== currentDate) {
      currentDate = e.date;
      list.innerHTML += `<h3>${currentDate} <span class="dayTotal">${formatCurrency(dayTotal[currentDate])}</span></h3>`;
    }

    list.innerHTML += `
      <div class="item">
      <i class="${e.cat.toLowerCase()}"></i>
        <span class="name">${e.title}</span>
        <span class="cat">${e.cat}</span>
        <span class="am">${formatCurrency(e.amount)}</span>
        <button data-id="${e.id}" class="del">x</button>
      </div>`;
  });
  document.querySelector(".foot").innerText =
    `Showing ${visible.length} of ${expenses.length} expenses`;
}

renderPage();
renderLegend(expenses);
renderSplits(expenses);

expenseBtn.addEventListener("click", (event) => {
  event.preventDefault();

  const expense = {
    id: Date.now(),
    title: document.querySelector("#expense-title").value.trim(),
    amount: Number(document.querySelector("#amount").value),
    cat: document.querySelector("#category").value,
    date: document.querySelector("#date").value,
  };

  if (!expense.date || expense.amount <= 0 || !expense.title) return;
  expenses.push(expense);

  saveToStorage();

  renderPage();
  renderTotalSpend();
  renderLegend(expenses);
  renderSplits(expenses);
});

function saveToStorage() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

// This function renders the splits of the expenses based on their categories and calculates the percentage of each category relative to the total expenses. It updates the HTML to visually represent these splits using colored spans.
function renderSplits(e) {
  const splitsCon = document.querySelector(".splits");
  splitsCon.innerHTML = "";

  const total = e.reduce((sum, e) => sum + e.amount, 0);

  const foodTotal = e
    .filter((e) => e.cat === "Food")
    .reduce((sum, e) => sum + e.amount, 0);
  const foodPerc = total === 0 ? 0 : (foodTotal / total) * 100;

  const transTotal = e
    .filter((e) => e.cat === "Transport")
    .reduce((sum, e) => sum + e.amount, 0);

  const transPerce = total === 0 ? 0 : (transTotal / total) * 100;

  const billTotal = e
    .filter((e) => e.cat === "Bills")
    .reduce((sum, e) => sum + e.amount, 0);
  const billPerce = total === 0 ? 0 : (billTotal / total) * 100;

  const otherTotal = e
    .filter((e) => e.cat === "Other")
    .reduce((sum, e) => sum + e.amount, 0);

  const otherPerce = total === 0 ? 0 : (otherTotal / total) * 100;
  splitsCon.innerHTML = `
  <span class="food " style="width: ${foodPerc}%"></span>
  <span class="transport " style="width: ${transPerce}%"></span>
  <span class="bills " style="width: ${billPerce}%"></span>
  <span class="other " style="width: ${otherPerce}%"></span>`;
}

function renderTotalSpend() {
  const totalSpend = expenses.reduce((e, current) => {
    return e + current.amount;
  }, 0);

  document.querySelector(".total").innerHTML = `
  ${totalSpend === 0 ? "₦00.00" : formatCurrency(totalSpend)}
  `;
}

renderTotalSpend();

document.querySelector(".day").addEventListener("click", (event) => {
  const delBtn = event.target.closest(".del");
  if (!delBtn) return;

  const id = Number(delBtn?.dataset.id);
  if (!id) return;
  const i = expenses.findIndex((e) => e.id === id);
  if (i === -1) return;
  expenses.splice(i, 1);
  saveToStorage();

  renderPage();
  renderTotalSpend();
  renderLegend(expenses);
  renderSplits(expenses);
});

const buttons = document.querySelectorAll(".filters button");

buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");

    activeFilter = btn.innerText;
    renderPage();
  });
});
