package com.leanin.portal.user;

import java.util.List;

public record CsvImportResult(
    int createdCount,
    int skippedCount,
    List<String> errors
) {}
