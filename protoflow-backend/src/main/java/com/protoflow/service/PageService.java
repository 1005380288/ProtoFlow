package com.protoflow.service;

import com.protoflow.dto.CreatePageDTO;
import com.protoflow.dto.PageDetailVO;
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
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PageService {

    private static final String DEFAULT_HTML_TEMPLATE = """
            <!DOCTYPE html>
            <html lang="zh">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>新页面</title>
            </head>
            <body>
                <h1>新页面</h1>
            </body>
            </html>""";

    private final PageRepository pageRepository;
    private final ProjectRepository projectRepository;
    private final FolderRepository folderRepository;

    public List<PageVO> listByProject(Long projectId) {
        return pageRepository.findByProjectId(projectId).stream()
                .map(this::toVO)
                .collect(Collectors.toList());
    }

    public PageDetailVO getDetail(Long id) {
        return toDetailVO(findById(id));
    }

    @Transactional
    public PageDetailVO create(Long projectId, CreatePageDTO dto) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("项目不存在"));

        Page page = new Page();
        page.setName(dto.getName());
        page.setProject(project);
        page.setHtmlContent(DEFAULT_HTML_TEMPLATE);
        page.setOrderIndex(0);

        if (dto.getFolderId() != null) {
            Folder folder = folderRepository.findById(dto.getFolderId())
                    .orElseThrow(() -> new EntityNotFoundException("文件夹不存在"));
            page.setFolder(folder);
        }

        return toDetailVO(pageRepository.save(page));
    }

    @Transactional
    public PageDetailVO update(Long id, String name, String htmlContent) {
        Page page = findById(id);
        if (name != null && !name.isBlank()) {
            page.setName(name);
        }
        if (htmlContent != null) {
            page.setHtmlContent(htmlContent);
        }
        return toDetailVO(pageRepository.save(page));
    }

    @Transactional
    public void delete(Long id) {
        Page page = findById(id);
        pageRepository.delete(page);
    }

    @Transactional
    public PageDetailVO copy(Long id) {
        Page original = findById(id);

        Page copy = new Page();
        copy.setName(original.getName() + "-副本");
        copy.setProject(original.getProject());
        copy.setFolder(original.getFolder());
        copy.setHtmlContent(original.getHtmlContent());
        copy.setOrderIndex(original.getOrderIndex());

        return toDetailVO(pageRepository.save(copy));
    }

    @Transactional
    public PageDetailVO importHtml(Long projectId, MultipartFile file, Long folderId) throws IOException {
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase().endsWith(".html")) {
            throw new IllegalArgumentException("仅支持导入 .html 格式文件");
        }

        String content = new String(file.getBytes(), StandardCharsets.UTF_8);
        if (content.isBlank()) {
            throw new IllegalArgumentException("文件内容不能为空");
        }

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("项目不存在"));

        // Strip .html extension for page name
        String pageName = filename.substring(0, filename.length() - 5);

        Page page = new Page();
        page.setName(pageName);
        page.setProject(project);
        page.setHtmlContent(content);
        page.setOrderIndex(0);

        if (folderId != null) {
            Folder folder = folderRepository.findById(folderId)
                    .orElseThrow(() -> new EntityNotFoundException("文件夹不存在"));
            page.setFolder(folder);
        }

        return toDetailVO(pageRepository.save(page));
    }

    public Page findById(Long id) {
        return pageRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("页面不存在"));
    }

    private PageVO toVO(Page page) {
        PageVO vo = new PageVO();
        vo.setId(page.getId());
        vo.setName(page.getName());
        vo.setFolderId(page.getFolder() != null ? page.getFolder().getId() : null);
        vo.setOrderIndex(page.getOrderIndex());
        return vo;
    }

    private PageDetailVO toDetailVO(Page page) {
        PageDetailVO vo = new PageDetailVO();
        vo.setId(page.getId());
        vo.setName(page.getName());
        vo.setProjectId(page.getProject().getId());
        vo.setFolderId(page.getFolder() != null ? page.getFolder().getId() : null);
        vo.setHtmlContent(page.getHtmlContent());
        vo.setOrderIndex(page.getOrderIndex());
        vo.setCreatedAt(page.getCreatedAt());
        vo.setUpdatedAt(page.getUpdatedAt());
        return vo;
    }
}
