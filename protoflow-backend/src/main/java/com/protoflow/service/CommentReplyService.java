package com.protoflow.service;

import com.protoflow.dto.CommentReplyVO;
import com.protoflow.dto.CreateCommentReplyDTO;
import com.protoflow.entity.Comment;
import com.protoflow.entity.CommentReply;
import com.protoflow.repository.CommentReplyRepository;
import com.protoflow.repository.CommentRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentReplyService {

    private final CommentReplyRepository commentReplyRepository;
    private final CommentRepository commentRepository;

    public List<CommentReplyVO> listByComment(Long commentId) {
        return commentReplyRepository.findByCommentIdOrderByCreatedAtAsc(commentId).stream()
                .map(this::toVO)
                .collect(Collectors.toList());
    }

    @Transactional
    public CommentReplyVO create(Long commentId, CreateCommentReplyDTO dto) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new EntityNotFoundException("评论不存在"));

        CommentReply reply = new CommentReply();
        reply.setComment(comment);
        reply.setAuthorName(dto.getAuthorName());
        reply.setContent(dto.getContent());

        return toVO(commentReplyRepository.save(reply));
    }

    private CommentReplyVO toVO(CommentReply reply) {
        CommentReplyVO vo = new CommentReplyVO();
        vo.setId(reply.getId());
        vo.setCommentId(reply.getComment().getId());
        vo.setAuthorName(reply.getAuthorName());
        vo.setContent(reply.getContent());
        vo.setCreatedAt(reply.getCreatedAt());
        return vo;
    }
}
