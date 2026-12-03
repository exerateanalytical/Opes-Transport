package com.transport.erp.controller;

import com.transport.erp.model.AccountingJournal;
import com.transport.erp.model.Budget;
import com.transport.erp.model.Employee;
import com.transport.erp.repository.AccountingJournalRepository;
import com.transport.erp.repository.BudgetRepository;
import com.transport.erp.repository.EmployeeRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/enterprise")
@CrossOrigin(origins = "*")
public class ErpEnterpriseController {

    private final EmployeeRepository employeeRepository;
    private final AccountingJournalRepository accountingJournalRepository;
    private final BudgetRepository budgetRepository;

    public ErpEnterpriseController(EmployeeRepository employeeRepository, AccountingJournalRepository accountingJournalRepository, BudgetRepository budgetRepository) {
        this.employeeRepository = employeeRepository;
        this.accountingJournalRepository = accountingJournalRepository;
        this.budgetRepository = budgetRepository;
    }

    // Employees (360 Profile)
    @GetMapping("/employees")
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    @PostMapping("/employees")
    public Employee createEmployee(@RequestBody Employee employee) {
        return employeeRepository.save(employee);
    }

    // SYSCOHADA Accounting Journals
    @GetMapping("/accounting")
    public List<AccountingJournal> getAllAccountingJournals() {
        return accountingJournalRepository.findAll();
    }

    @PostMapping("/accounting")
    public AccountingJournal createAccountingJournal(@RequestBody AccountingJournal journal) {
        return accountingJournalRepository.save(journal);
    }

    // Budgets & Expenditures
    @GetMapping("/budgets")
    public List<Budget> getAllBudgets() {
        return budgetRepository.findAll();
    }

    @PostMapping("/budgets")
    public Budget createBudget(@RequestBody Budget budget) {
        return budgetRepository.save(budget);
    }
}
