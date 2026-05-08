package com.protoflow.service;

import com.protoflow.dto.CreateEventBindingDTO;
import com.protoflow.dto.EventBindingVO;
import com.protoflow.entity.EventBinding;
import com.protoflow.entity.Page;
import com.protoflow.repository.EventBindingRepository;
import com.protoflow.repository.PageRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventBindingService {

    private final EventBindingRepository eventBindingRepository;
    private final PageRepository pageRepository;

    public List<EventBindingVO> listByPage(Long pageId) {
        return eventBindingRepository.findByPageId(pageId).stream()
                .map(this::toVO)
                .collect(Collectors.toList());
    }

    @Transactional
    public EventBindingVO create(Long pageId, CreateEventBindingDTO dto) {
        Page page = pageRepository.findById(pageId)
                .orElseThrow(() -> new EntityNotFoundException("页面不存在"));
        Page targetPage = pageRepository.findById(dto.getTargetPageId())
                .orElseThrow(() -> new EntityNotFoundException("目标页面不存在"));

        EventBinding binding = new EventBinding();
        binding.setPage(page);
        binding.setElementSelector(dto.getElementSelector());
        binding.setEventType(dto.getEventType());
        binding.setTargetPage(targetPage);

        return toVO(eventBindingRepository.save(binding));
    }

    @Transactional
    public void delete(Long id) {
        EventBinding binding = eventBindingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("事件绑定不存在"));
        eventBindingRepository.delete(binding);
    }

    private EventBindingVO toVO(EventBinding binding) {
        EventBindingVO vo = new EventBindingVO();
        vo.setId(binding.getId());
        vo.setPageId(binding.getPage().getId());
        vo.setElementSelector(binding.getElementSelector());
        vo.setEventType(binding.getEventType());
        vo.setTargetPageId(binding.getTargetPage().getId());
        vo.setTargetPageName(binding.getTargetPage().getName());
        return vo;
    }
}
