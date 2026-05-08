package com.protoflow.service;

import com.protoflow.dto.CommentVO;
import com.protoflow.dto.CreateCommentDTO;
import com.protoflow.entity.Comment;
import com.protoflow.entity.Page;
import com.protoflow.repository.CommentReplyRepository;
import com.protoflow.repository.CommentRepository;
import com.protoflow.repository.PageRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final CommentReplyRepository commentReplyRepository;
    private final PageRepository pageRepository;

    public List<CommentVO> listByPage(Long pageId) {
        return commentRepository.findByPageIdOrderByCreatedAtDesc(pageId).stream()
                .map(this::toVO)
                .collect(Collectors.toList());
    }

    @Transactional
    public CommentVO create(Long pageId, CreateCommentDTO dto) {
        Page page = pageRepository.findById(pageId)
                .orElseThrow(() -> new EntityNotFoundException("页面不存在"));

        Comment comment = new Comment();
        comment.setPage(page);
        comment.setAuthorName(dto.getAuthorName());
        comment.setContent(dto.getContent());
        comment.setPositionX(dto.getPositionX());
        comment.setPositionY(dto.getPositionY());
        comment.setResolved(false);

        return toVO(commentRepository.save(comment));
    }

    @Transactional
    public CommentVO resolve(Long id) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("评论不存在"));
        comment.setResolved(true);
        return toVO(commentRepository.save(comment));
    }

    @Transactional
    public CommentVO unresolve(Long id) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("评论不存在"));
        comment.setResolved(false);
        return toVO(commentRepository.save(comment));
    }

    @Transactional
    public void delete(Long id) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("评论不存在"));
        commentRepository.delete(comment);
    }

    @Transactional
    public CommentVO updatePosition(Long id, Double positionX, Double positionY) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("评论不存在"));
        if (positionX != null) comment.setPositionX(positionX);
        if (positionY != null) comment.setPositionY(positionY);
        return toVO(commentRepository.save(comment));
    }

    private CommentVO toVO(Comment comment) {
        CommentVO vo = new CommentVO();
        vo.setId(comment.getId());
        vo.setPageId(comment.getPage().getId());
        vo.setAuthorName(comment.getAuthorName());
        vo.setContent(comment.getContent());
        vo.setPositionX(comment.getPositionX());
        vo.setPositionY(comment.getPositionY());
        vo.setResolved(comment.getResolved());
        vo.setReplyCount((int) commentReplyRepository.countByCommentId(comment.getId()));
        vo.setCreatedAt(comment.getCreatedAt());
        vo.setUpdatedAt(comment.getUpdatedAt());
        return vo;
    }
}
