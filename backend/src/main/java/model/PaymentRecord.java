package model;

/**
 * Represents an individual payment record contributed toward an event,
 * capturing the payment description and the amount.
 */
public class PaymentRecord extends Transaction {

    public PaymentRecord(String description, double amount) {
        super(description, amount);
    }

    @Override
    public String toString() {
        return "Payment: " + getDescription() + " | Amount: $" + getAmount();
    }
}