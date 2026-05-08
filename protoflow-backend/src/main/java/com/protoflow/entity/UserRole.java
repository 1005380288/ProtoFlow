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
@Table(name = "user_role",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_group",
                        columnNames = {"user_id", "project_group_id"}
                ),
                @UniqueConstraint(
                        name = "uk_user_project",
                        columnNames = {"user_id", "project_id"}
                )
        },
        indexes = {
                @Index(name = "idx_ur_user_id", columnList = "user_id"),
                @Index(name = "idx_ur_group_id", columnList = "project_group_id"),
                @Index(name = "idx_ur_project_id", columnList = "project_id")
        }
)
public class UserRole {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    @ToString.Exclude
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_group_id")
    @JsonIgnore
    @ToString.Exclude
    private ProjectGroup projectGroup;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    @JsonIgnore
    @ToString.Exclude
    private Project project;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProjectRole role;
}
