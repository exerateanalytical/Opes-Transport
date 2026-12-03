package com.operator.transport.finance;

import com.operator.transport.audit.AuditChainService;
import com.operator.transport.authorization.ActorContext;
import com.operator.transport.authorization.PolicyDecisionEngine;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

/**
 * Deterministic SYSCOHADA Double-Entry Ledger Posting Service (M32).
 * Rejects unbalanced XAF entries and blocks posting to unapproved DRAFT accounts.
 */
@Service
public class AccountingPostingService {

    public record JournalLine(String accountCode, long debitXaf, long creditXaf, String branchCode) {}

    private final JdbcClient jdbc;
    private final PolicyDecisionEngine policy;
    private final AuditChainService audit;

    public AccountingPostingService(JdbcClient jdbc, PolicyDecisionEngine policy, AuditChainService audit) {
        this.jdbc = jdbc;
        this.policy = policy;
        this.audit = audit;
    }

    @Transactional
    public UUID postBalancedJournal(ActorContext actor, String entryRef, String description, List<JournalLine> lines) {
        UUID corrId = UUID.randomUUID();
        var decision = policy.decide(actor, "accounting.m32-p03.post", actor.scopeId(), null, false, corrId);
        if (!decision.allowed()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, decision.safeReason());
        }
        if (lines == null || lines.size() < 2) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "SYSCOHADA journal requires at least two balanced lines.");
        }

        long totalDebit = 0;
        long totalCredit = 0;
        for (JournalLine line : lines) {
            if (line.debitXaf() < 0 || line.creditXaf() < 0 || (line.debitXaf() > 0 && line.creditXaf() > 0)) {
                throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Invalid negative or dual-sided line on account " + line.accountCode());
            }
            totalDebit += line.debitXaf();
            totalCredit += line.creditXaf();

            String acctStatus = jdbc.sql("SELECT status FROM accounting.ledger_account WHERE account_code = :code")
                .param("code", line.accountCode())
                .query(String.class)
                .optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Unknown SYSCOHADA account: " + line.accountCode()));

            if (!"ACTIVE".equals(acctStatus)) {
                throw new ResponseStatusException(HttpStatus.PRECONDITION_FAILED, "Account " + line.accountCode() + " is not accountant-activated (" + acctStatus + ").");
            }
        }

        if (totalDebit == 0 || totalDebit != totalCredit) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Unbalanced journal rejected: debit=" + totalDebit + " XAF, credit=" + totalCredit + " XAF.");
        }

        UUID journalId = UUID.randomUUID();
        audit.recordDecision(actor, "accounting.m32-p03.post", journalId.toString(), "ALLOW", "BALANCED_POSTING_" + totalDebit + "_XAF", corrId, entryRef);
        return journalId;
    }
}
