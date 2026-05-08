package com.protoflow.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "event_binding", indexes = {
        @Index(name = "idx_event_binding_page_id", columnList = "page_id"),
        @Index(name = "idx_event_binding_target_page_id", columnList = "target_page_id")
})
public class EventBinding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "page_id", nullable = false)
    @JsonIgnore
    @ToString.Exclude
    private Page page;

    @Column(name = "element_selector", nullable = false, length = 500)
    private String elementSelector;

    @Column(name = "event_type", nullable = false, length = 20)
    private String eventType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "target_page_id", nullable = false)
    @JsonIgnore
    @ToString.Exclude
    private Page targetPage;
}
