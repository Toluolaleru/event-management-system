package model;

// this represents an individual expense record associated with an event
// it captures the expense description and amount.

public class ExpenseRecord extends Transaction {

    public ExpenseRecord(String description, double amount) {
        super(description, amount);
    }

    @Override
    public String toString() {
        return "Expense: " + getDescription() + " | Amount: $" + getAmount();
    }
}