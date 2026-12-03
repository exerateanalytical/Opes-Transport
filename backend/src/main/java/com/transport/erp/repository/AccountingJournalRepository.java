package com.transport.erp.repository;

import com.transport.erp.model.AccountingJournal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AccountingJournalRepository extends JpaRepository<AccountingJournal, Long> {
}
