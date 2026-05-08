package com.protoflow.repository;

import com.protoflow.entity.EventBinding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventBindingRepository extends JpaRepository<EventBinding, Long> {

    List<EventBinding> findByPageId(Long pageId);
}
