package com.protoflow.service;

import com.protoflow.dto.CreateFolderDTO;
import com.protoflow.dto.FolderTreeVO;
import com.protoflow.dto.PageVO;
import com.protoflow.entity.Folder;
import com.protoflow.entity.Page;
import com.protoflow.entity.Project;
import com.protoflow.repository.FolderRepository;
import com.protoflow.repository.PageRepository;
import com.protoflow.repository.ProjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FolderService {

    private final FolderRepository folderRepository;
    private final ProjectRepository projectRepository;
    private final PageRepository pageRepository;

    public List<FolderTreeVO> getTree(Long projectId) {
        List<Folder> folders = folderRepository.findByProjectId(projectId);
        List<Page> pages = pageRepository.findByProjectId(projectId);
        return buildTree(folders, pages);
    }

    @Transactional
    public FolderTreeVO create(Long projectId, CreateFolderDTO dto) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("项目不存在"));

        Folder folder = new Folder();
        String name = (dto.getName() != null && !dto.getName().isBlank())
                ? dto.getName() : "新建文件夹";
        folder.setName(name);
        folder.setProject(project);
        folder.setOrderIndex(0);

        if (dto.getParentId() != null) {
            Folder parent = folderRepository.findById(dto.getParentId())
                    .orElseThrow(() -> new EntityNotFoundException("父文件夹不存在"));
            folder.setParent(parent);
        }

        Folder saved = folderRepository.save(folder);
        return toTreeVO(saved);
    }

    @Transactional
    public FolderTreeVO rename(Long id, String name) {
        Folder folder = findById(id);
        folder.setName(name);
        return toTreeVO(folderRepository.save(folder));
    }

    @Transactional
    public void delete(Long id) {
        Folder folder = findById(id);
        folderRepository.delete(folder);
    }

    private Folder findById(Long id) {
        return folderRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("文件夹不存在"));
    }

    /**
     * Build nested tree from flat folder/page lists.
     */
    List<FolderTreeVO> buildTree(List<Folder> folders, List<Page> pages) {
        // Group pages by folderId (null key = root-level pages)
        Map<Long, List<Page>> pagesByFolder = pages.stream()
                .filter(p -> p.getFolder() != null)
                .collect(Collectors.groupingBy(p -> p.getFolder().getId()));

        // Convert folders to VOs
        Map<Long, FolderTreeVO> voMap = folders.stream()
                .collect(Collectors.toMap(Folder::getId, this::toTreeVO));

        List<FolderTreeVO> roots = new ArrayList<>();

        for (Folder folder : folders) {
            FolderTreeVO vo = voMap.get(folder.getId());

            // Attach pages to this folder
            List<Page> folderPages = pagesByFolder.getOrDefault(folder.getId(), List.of());
            vo.setPages(folderPages.stream().map(this::toPageVO).collect(Collectors.toList()));

            // Build parent-child relationships
            if (folder.getParent() != null && voMap.containsKey(folder.getParent().getId())) {
                voMap.get(folder.getParent().getId()).getChildren().add(vo);
            } else {
                roots.add(vo);
            }
        }

        return roots;
    }

    private FolderTreeVO toTreeVO(Folder folder) {
        FolderTreeVO vo = new FolderTreeVO();
        vo.setId(folder.getId());
        vo.setName(folder.getName());
        vo.setParentId(folder.getParent() != null ? folder.getParent().getId() : null);
        vo.setOrderIndex(folder.getOrderIndex());
        vo.setChildren(new ArrayList<>());
        vo.setPages(new ArrayList<>());
        return vo;
    }

    private PageVO toPageVO(Page page) {
        PageVO vo = new PageVO();
        vo.setId(page.getId());
        vo.setName(page.getName());
        vo.setFolderId(page.getFolder() != null ? page.getFolder().getId() : null);
        vo.setOrderIndex(page.getOrderIndex());
        return vo;
    }
}
