package com.operator.transport.finance;

import com.operator.transport.audit.AuditChainService;
import com.operator.transport.authorization.ActorContext;
import com.operator.transport.authorization.PolicyDecisionEngine;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Deterministic SYSCOHADA Double-Entry Ledger Posting Service (M32).
 * Rejects unbalanced XAF entries, blocks posting to unapproved DRAFT accounts,
 * and persists journal headers, balanced lines, and transactional outbox events in PostgreSQL.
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

    public List<Map<String, Object>> listGlAccounts() {
        return jdbc.sql("""
            SELECT id, code, name, account_type, control_account, status
            FROM accounting.gl_account
            ORDER BY code ASC
            """).query().listOfRows();
    }

    public List<Map<String, Object>> listRecentJournals() {
        return jdbc.sql("""
            SELECT je.id, je.journal_no, je.posting_date, je.currency, je.status,
                   COALESCE(SUM(jl.debit_minor), 0) AS total_debit_xaf,
                   COALESCE(SUM(jl.credit_minor), 0) AS total_credit_xaf
            FROM accounting.journal_entry je
            LEFT JOIN accounting.journal_line jl ON jl.journal_id = je.id
            GROUP BY je.id, je.journal_no, je.posting_date, je.currency, je.status
            ORDER BY je.created_at DESC
            LIMIT 50
            """).query().listOfRows();
    }

    @Transactional
    public Map<String, Object> activateGlAccount(ActorContext actor, String accountCode) {
        UUID corrId = UUID.randomUUID();
        var decision = policy.decide(actor, "accounting.m32-p01.approve", actor.scopeId(), null, false, corrId);
        if (!decision.allowed()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, decision.safeReason());
        }
        int updated = jdbc.sql("""
            UPDATE accounting.gl_account
            SET status = 'ACTIVE', version = version + 1, updated_at = now()
            WHERE code = :code
            """)
            .param("code", accountCode)
            .update();
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown SYSCOHADA account: " + accountCode);
        }
        audit.recordDecision(actor, "accounting.m32-p01.approve", accountCode, "ALLOW", "GL_ACCOUNT_ACTIVATED", corrId, accountCode);
        return Map.of("accountCode", accountCode, "status", "ACTIVE");
    }

    @Transactional
    public UUID postBalancedJournal(ActorContext actor, String entryRef, String description, List<JournalLine> lines) {
        UUID corrId = UUID.randomUUID();
        var decision = policy.decide(actor, "accounting.m32-p02.post", actor.scopeId(), null, false, corrId);
        if (!decision.allowed()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, decision.safeReason());
        }
        if (lines == null || lines.size() < 2) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "SYSCOHADA journal requires at least two balanced lines.");
        }

        UUID openPeriodId = jdbc.sql("""
            SELECT id FROM accounting.fiscal_period
            WHERE status = 'OPEN'
            ORDER BY starts_on DESC
            LIMIT 1
            """)
            .query(UUID.class)
            .optional()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.PRECONDITION_FAILED, "No OPEN fiscal period configured for ledger posting."));

        long totalDebit = 0;
        long totalCredit = 0;
        UUID journalId = UUID.randomUUID();

        record ResolvedLine(UUID accountId, UUID branchId, long debitXaf, long creditXaf) {}
        java.util.ArrayList<ResolvedLine> resolved = new java.util.ArrayList<>();

        for (JournalLine line : lines) {
            if (line.debitXaf() < 0 || line.creditXaf() < 0 || (line.debitXaf() > 0 && line.creditXaf() > 0)) {
                throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Invalid negative or dual-sided line on account " + line.accountCode());
            }
            if (line.debitXaf() == 0 && line.creditXaf() == 0) {
                throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Zero-amount journal line rejected on account " + line.accountCode());
            }
            totalDebit += line.debitXaf();
            totalCredit += line.creditXaf();

            var acctOpt = jdbc.sql("SELECT id, status FROM accounting.gl_account WHERE code = :code")
                .param("code", line.accountCode())
                .query((rs, rn) -> Map.entry(UUID.fromString(rs.getString("id")), rs.getString("status")))
                .optional();

            var acct = acctOpt.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Unknown SYSCOHADA account: " + line.accountCode()));
            if (!"ACTIVE".equals(acct.getValue())) {
                throw new ResponseStatusException(HttpStatus.PRECONDITION_FAILED, "Account " + line.accountCode() + " is not accountant-activated (" + acct.getValue() + ").");
            }

            UUID lineBranchId = actor.branchId();
            if (line.branchCode() != null && !line.branchCode().isBlank()) {
                lineBranchId = jdbc.sql("SELECT id FROM branches.branch WHERE code = :bcode OR id::text = :bcode LIMIT 1")
                    .param("bcode", line.branchCode())
                    .query(UUID.class)
                    .optional()
                    .orElse(actor.branchId());
            }
            resolved.add(new ResolvedLine(acct.getKey(), lineBranchId, line.debitXaf(), line.creditXaf()));
        }

        if (totalDebit == 0 || totalDebit != totalCredit) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Unbalanced journal rejected: debit=" + totalDebit + " XAF, credit=" + totalCredit + " XAF.");
        }

        jdbc.sql("""
            INSERT INTO accounting.journal_entry (id, journal_no, source_event_id, period_id, posting_date, branch_id, currency, status)
            VALUES (:id, :journalNo, :sourceEventId, :periodId, :postingDate, :branchId, 'XAF', 'POSTED')
            """)
            .param("id", journalId)
            .param("journalNo", entryRef)
            .param("sourceEventId", corrId)
            .param("periodId", openPeriodId)
            .param("postingDate", LocalDate.now())
            .param("branchId", actor.branchId())
            .update();

        for (ResolvedLine rl : resolved) {
            jdbc.sql("""
                INSERT INTO accounting.journal_line (id, journal_id, account_id, branch_id, debit_minor, credit_minor)
                VALUES (:id, :journalId, :accountId, :branchId, :debitMinor, :creditMinor)
                """)
                .param("id", UUID.randomUUID())
                .param("journalId", journalId)
                .param("accountId", rl.accountId())
                .param("branchId", rl.branchId())
                .param("debitMinor", rl.debitXaf())
                .param("creditMinor", rl.creditXaf())
                .update();
        }

        String outboxPayload = String.format(
            "{\"eventId\":\"%s\",\"journalId\":\"%s\",\"entryRef\":\"%s\",\"amountXaf\":%d,\"currency\":\"XAF\"}",
            corrId, journalId, entryRef.replace("\"", ""), totalDebit
        );
        jdbc.sql("""
            INSERT INTO outbox.event_outbox (aggregate_type, aggregate_id, event_type, payload, idempotency_key)
            VALUES ('ACCOUNTING_JOURNAL', :aggId, 'transport.accounting.journal-posted.v1', CAST(:payload AS jsonb), :idemKey)
            ON CONFLICT (idempotency_key) DO NOTHING
            """)
            .param("aggId", journalId)
            .param("payload", outboxPayload)
            .param("idemKey", "OUTBOX-JRN-" + journalId)
            .update();

        audit.recordDecision(actor, "accounting.m32-p02.post", journalId.toString(), "ALLOW", "BALANCED_POSTING_" + totalDebit + "_XAF", corrId, description);
        return journalId;
    }
}
