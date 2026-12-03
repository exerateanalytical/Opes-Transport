package com.transport.erp.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String employeeCode;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, length = 50)
    private String role; // DRIVER, CONDUCTOR, CASHIER, MECHANIC, MANAGER, ADMIN

    @Column(nullable = false, length = 50)
    private String branch;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal baseSalaryXaf;

    @Column(length = 50)
    private String licenseNumber;

    private LocalDate licenseExpiry;

    @Column(nullable = false, length = 30)
    private String status; // ACTIVE, ON_LEAVE, SUSPENDED, TERMINATED

    private LocalDateTime createdAt = LocalDateTime.now();

    public Employee() {}

    public Employee(String employeeCode, String fullName, String role, String branch, BigDecimal baseSalaryXaf, String licenseNumber, LocalDate licenseExpiry, String status) {
        this.employeeCode = employeeCode;
        this.fullName = fullName;
        this.role = role;
        this.branch = branch;
        this.baseSalaryXaf = baseSalaryXaf;
        this.licenseNumber = licenseNumber;
        this.licenseExpiry = licenseExpiry;
        this.status = status;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmployeeCode() { return employeeCode; }
    public void setEmployeeCode(String employeeCode) { this.employeeCode = employeeCode; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    public BigDecimal getBaseSalaryXaf() { return baseSalaryXaf; }
    public void setBaseSalaryXaf(BigDecimal baseSalaryXaf) { this.baseSalaryXaf = baseSalaryXaf; }

    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }

    public LocalDate getLicenseExpiry() { return licenseExpiry; }
    public void setLicenseExpiry(LocalDate licenseExpiry) { this.licenseExpiry = licenseExpiry; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
