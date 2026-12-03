package controller;

import model.Event;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RestController;
import service.EventManager;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api")
public class EventController {

    private final EventManager eventManager;

    public EventController() {
        this.eventManager = new EventManager();
        // Preload sample data so the API isn't empty
        initializeSampleData();
    }

    @GetMapping("/events")
    public List<Event> getAllEvents() {
        return eventManager.getAllEvents();
    }

    private void initializeSampleData() {
        Event techConf = new Event("Tech Conference 2026", "2026-11-15", "Toronto Convention Centre", "Work", 5000.0);
        techConf.addExpense(new model.ExpenseRecord("Venue Rental", 2500.0));
        techConf.addPayment(new model.PaymentRecord("Corporate Sponsorship", 4000.0));
        eventManager.addEvent(techConf);

        Event birthday = new Event("Birthday Gala", "2026-12-01", "Vaughan Banquet Hall", "Social", 1500.0);
        birthday.addExpense(new model.ExpenseRecord("DJ and Sound System", 400.0));
        eventManager.addEvent(birthday);
    }
}