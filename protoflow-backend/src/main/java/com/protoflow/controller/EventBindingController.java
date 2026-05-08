package com.protoflow.controller;

import com.protoflow.dto.CreateEventBindingDTO;
import com.protoflow.dto.EventBindingVO;
import com.protoflow.service.EventBindingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequiredArgsConstructor
public class EventBindingController {

    private final EventBindingService eventBindingService;

    @GetMapping("/api/pages/{pageId}/event-bindings")
    public ResponseEntity<List<EventBindingVO>> listByPage(@PathVariable Long pageId) {
        return ResponseEntity.ok(eventBindingService.listByPage(pageId));
    }

    @PostMapping("/api/pages/{pageId}/event-bindings")
    public ResponseEntity<EventBindingVO> create(
            @PathVariable Long pageId,
            @Valid @RequestBody CreateEventBindingDTO dto) {
        return ResponseEntity.ok(eventBindingService.create(pageId, dto));
    }

    @DeleteMapping("/api/event-bindings/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        eventBindingService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
