package com.leanin.portal.query;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QueryReplyRepository extends JpaRepository<QueryReply, UUID> {
    List<QueryReply> findByQueryIdOrderByCreatedAtAsc(UUID queryId);
    long countByQueryId(UUID queryId);
}
