let expenseList = loadExpenses();
let nextId = Math.max(Number(localStorage.getItem("nextId")), ...expenseList.map((expense) => expense.id));
const expenseForm = document.getElementById("expense-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const error = document.getElementById("error");
const expenseListEl = document.getElementById("expense-list");
const empty = document.getElementById("empty");
const catTotals = document.getElementById("category-totals");
const grandTotalEl = document.getElementById("grand-total");
const clearAll = document.getElementById("clear-all");

//render page
function render() {
  expenseListEl.textContent = "";
  catTotals.textContent = "";
  expenseList.forEach(({ id, description, amount, category, date }) => {
    const expenseEl = document.createElement("li");
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("data-id", id);
    expenseEl.textContent = `Description: ${description} Amount: ${formatMoney(amount)} Category: ${category} Date: ${date}`;
    expenseListEl.appendChild(expenseEl);
    expenseEl.appendChild(deleteBtn);
  });
  empty.hidden = expenseList.length > 0;
  const totals = getCategoryTotals(expenseList);
  Object.entries(totals).forEach(([category, total]) => {
    const catListItem = document.createElement("li");
    catListItem.textContent = `${category}: ${formatMoney(total)}`;
    catTotals.appendChild(catListItem);
  });
  const allExpensesAmounts = expenseList.map((expense) => expense.amount);
  const grandTotal = sumAmounts(...allExpensesAmounts);
  grandTotalEl.textContent = formatMoney(grandTotal);
}
// totals by category
function getCategoryTotals(expenses) {
  const total = expenses.reduce((sum, { category, amount }) => {
    sum[category] = sum[category] || 0;
    sum[category] = sum[category] + amount;
    return sum;
  }, {});
  return total;
}

// add amounts together
function sumAmounts(...amounts) {
  const sum = amounts.reduce((total, currentVal) => {
    return total + currentVal;
  }, 0);
  return sum;
}

//form submit handler
function formSubmitHandler(e) {
  e.preventDefault();
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;
  const isValidInput = description.length > 0 && amount > 0 && date.length > 0;
  error.hidden = isValidInput;
  if (!isValidInput) {
    return;
  }
  const newExpense = { id: ++nextId, description, amount, category, date };
  localStorage.setItem("nextId", nextId);
  expenseList = [...expenseList, newExpense];
  saveExpenses(expenseList);
  expenseForm.reset();
  render();
}

//save expenses to localStorage
function saveExpenses(expenses) {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

// load expenses from localStorage
function loadExpenses() {
  const savedExpenses = localStorage.getItem("expenses");
  if (savedExpenses) {
    return JSON.parse(savedExpenses);
  }
  return [];
}

// delete an expense
function deleteHandler(e) {
  const isDeleteBtn = e.target.hasAttribute("data-id");
  if (isDeleteBtn) {
    const clickedId = Number(e.target.getAttribute("data-id"));
    expenseList = expenseList.filter((item) => item.id !== clickedId);
    saveExpenses(expenseList);
    render();
  }
}

// clear expense list
function clearExpenses() {
  expenseList = [];
  localStorage.removeItem("expenses");
  render();
}

//format money
const formatMoney = (number) => "$" + number.toFixed(2);

//event listeners
expenseForm.addEventListener("submit", formSubmitHandler);
expenseListEl.addEventListener("click", deleteHandler);
clearAll.addEventListener("click", clearExpenses);

render();
