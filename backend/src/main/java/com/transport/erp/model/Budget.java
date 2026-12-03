package com.transport.erp.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "budgets")
public class Budget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String department; // FLEET, OPERATIONS, HR, MARKETING, ADMINISTRATION

    @Column(nullable = false, length = 50)
    private String fiscalYear; // e.g. 2026

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal allocatedBudgetXaf;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal actualSpentXaf;

    @Column(nullable = false, length = 30)
    private String status; // APPROVED, REVIEW, EXCEEDED

    private LocalDateTime createdAt = LocalDateTime.now();

    public Budget() {}

    public Budget(String department, String fiscalYear, BigDecimal allocatedBudgetXaf, BigDecimal actualSpentXaf, String status) {
        this.department = department;
        this.fiscalYear = fiscalYear;
        this.allocatedBudgetXaf = allocatedBudgetXaf;
        this.actualSpentXaf = actualSpentXaf;
        this.status = status;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getFiscalYear() { return fiscalYear; }
    public void setFiscalYear(String fiscalYear) { this.fiscalYear = fiscalYear; }

    public BigDecimal getAllocatedBudgetXaf() { return allocatedBudgetXaf; }
    public void setAllocatedBudgetXaf(BigDecimal allocatedBudgetXaf) { this.allocatedBudgetXaf = allocatedBudgetXaf; }

    public BigDecimal getActualSpentXaf() { return actualSpentXaf; }
    public void setActualSpentXaf(BigDecimal actualSpentXaf) { this.actualSpentXaf = actualSpentXaf; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
