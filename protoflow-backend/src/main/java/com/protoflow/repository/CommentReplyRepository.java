package com.protoflow.repository;

import com.protoflow.entity.CommentReply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentReplyRepository extends JpaRepository<CommentReply, Long> {

    List<CommentReply> findByCommentIdOrderByCreatedAtAsc(Long commentId);

    long countByCommentId(Long commentId);
}
