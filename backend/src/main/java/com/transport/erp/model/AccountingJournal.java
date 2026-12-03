package com.transport.erp.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "accounting_journals")
public class AccountingJournal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String entryNumber;

    @Column(nullable = false, length = 20)
    private String accountNumber; // SYSCOHADA account e.g. 521000 Bank, 411000 Customers

    @Column(nullable = false, length = 150)
    private String accountName;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal debitXaf;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal creditXaf;

    @Column(nullable = false)
    private LocalDate entryDate;

    @Column(nullable = false, length = 255)
    private String description;

    private LocalDateTime createdAt = LocalDateTime.now();

    public AccountingJournal() {}

    public AccountingJournal(String entryNumber, String accountNumber, String accountName, BigDecimal debitXaf, BigDecimal creditXaf, LocalDate entryDate, String description) {
        this.entryNumber = entryNumber;
        this.accountNumber = accountNumber;
        this.accountName = accountName;
        this.debitXaf = debitXaf;
        this.creditXaf = creditXaf;
        this.entryDate = entryDate;
        this.description = description;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEntryNumber() { return entryNumber; }
    public void setEntryNumber(String entryNumber) { this.entryNumber = entryNumber; }

    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String accountNumber) { this.accountNumber = accountNumber; }

    public String getAccountName() { return accountName; }
    public void setAccountName(String accountName) { this.accountName = accountName; }

    public BigDecimal getDebitXaf() { return debitXaf; }
    public void setDebitXaf(BigDecimal debitXaf) { this.debitXaf = debitXaf; }

    public BigDecimal getCreditXaf() { return creditXaf; }
    public void setCreditXaf(BigDecimal creditXaf) { this.creditXaf = creditXaf; }

    public LocalDate getEntryDate() { return entryDate; }
    public void setEntryDate(LocalDate entryDate) { this.entryDate = entryDate; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
