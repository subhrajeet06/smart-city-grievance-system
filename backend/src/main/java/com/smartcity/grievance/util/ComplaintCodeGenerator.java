package com.smartcity.grievance.util;

import org.springframework.stereotype.Component;

import java.time.Year;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Generates unique, human-readable complaint codes in the format:
 * CMP-YYYY-XXXXXX (e.g. CMP-2026-000123)
 *
 * Sequence is seeded from the DB record count at startup by the service layer
 * and incremented in-memory; uniqueness is enforced at the DB level via a
 * UNIQUE constraint on complaint_code, with retry-on-collision handled by the caller.
 */
@Component
public class ComplaintCodeGenerator {

    private final AtomicLong sequence = new AtomicLong(0);

    public void initSequence(long startValue) {
        sequence.set(startValue);
    }

    public String generate() {
        long next = sequence.incrementAndGet();
        int year = Year.now().getValue();
        return String.format("CMP-%d-%06d", year, next);
    }
}
