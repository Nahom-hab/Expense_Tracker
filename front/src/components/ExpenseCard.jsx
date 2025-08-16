const ExpenseCard = ({ expense }) => (
  <div className="border p-2 m-2 rounded shadow">
    <h3>{expense.description}</h3>
    <p>Amount: ${expense.amount}</p>
    <p>Category: {expense.category}</p>
    <p>Date: {new Date(expense.date).toLocaleDateString()}</p>
  </div>
);

export default ExpenseCard;
