package com.protoflow.service;

import com.protoflow.entity.Folder;
import com.protoflow.entity.Page;
import com.protoflow.entity.Project;
import com.protoflow.repository.FolderRepository;
import com.protoflow.repository.PageRepository;
import com.protoflow.repository.ProjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
@RequiredArgsConstructor
public class ExportService {

    private static final String ECHARTS_CDN_TAG =
            "<script src=\"https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js\"></script>";

    private final PageRepository pageRepository;
    private final ProjectRepository projectRepository;
    private final FolderRepository folderRepository;

    /**
     * Export a single page as HTML bytes with ECharts CDN injection.
     */
    public byte[] exportPageHtml(Long pageId) {
        Page page = pageRepository.findById(pageId)
                .orElseThrow(() -> new EntityNotFoundException("页面不存在"));
        String html = injectEChartsCdn(page.getHtmlContent());
        return html.getBytes(StandardCharsets.UTF_8);
    }

    /**
     * Get the export filename for a page.
     */
    public String getPageExportFilename(Long pageId) {
        Page page = pageRepository.findById(pageId)
                .orElseThrow(() -> new EntityNotFoundException("页面不存在"));
        return page.getName() + ".html";
    }

    /**
     * Export an entire project as a ZIP preserving folder hierarchy.
     */
    public byte[] exportProjectZip(Long projectId) throws IOException {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("项目不存在"));

        List<Page> pages = pageRepository.findByProjectId(projectId);
        List<Folder> folders = folderRepository.findByProjectId(projectId);

        // Build folder path map: folderId -> "folder/subfolder/"
        Map<Long, String> folderPaths = buildFolderPaths(folders);

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(baos)) {
            for (Page page : pages) {
                String path = "";
                if (page.getFolder() != null) {
                    path = folderPaths.getOrDefault(page.getFolder().getId(), "");
                }
                String entryName = path + page.getName() + ".html";
                String html = injectEChartsCdn(page.getHtmlContent());

                ZipEntry entry = new ZipEntry(entryName);
                zos.putNextEntry(entry);
                zos.write(html.getBytes(StandardCharsets.UTF_8));
                zos.closeEntry();
            }
        }

        return baos.toByteArray();
    }

    /**
     * Get the export filename for a project ZIP.
     */
    public String getProjectExportFilename(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("项目不存在"));
        return project.getName() + ".zip";
    }

    /**
     * Inject ECharts CDN script if HTML contains ECharts-related code
     * but doesn't already have the CDN reference.
     */
    String injectEChartsCdn(String html) {
        if (html == null || html.isEmpty()) {
            return html;
        }

        // Check if HTML contains ECharts-related code
        boolean containsECharts = html.contains("echarts") || html.contains("ECharts");
        if (!containsECharts) {
            return html;
        }

        // Check if CDN is already present
        if (html.contains("cdn.jsdelivr.net/npm/echarts") || html.contains("cdnjs.cloudflare.com/ajax/libs/echarts")) {
            return html;
        }

        // Inject before </head>
        int headCloseIndex = html.indexOf("</head>");
        if (headCloseIndex >= 0) {
            return html.substring(0, headCloseIndex)
                    + "    " + ECHARTS_CDN_TAG + "\n"
                    + html.substring(headCloseIndex);
        }

        // If no </head> tag, prepend the script
        return ECHARTS_CDN_TAG + "\n" + html;
    }

    /**
     * Build a map of folderId -> path string (e.g., "parent/child/").
     */
    private Map<Long, String> buildFolderPaths(List<Folder> folders) {
        Map<Long, Folder> folderMap = folders.stream()
                .collect(Collectors.toMap(Folder::getId, f -> f));

        return folders.stream()
                .collect(Collectors.toMap(Folder::getId, f -> buildPath(f, folderMap)));
    }

    private String buildPath(Folder folder, Map<Long, Folder> folderMap) {
        StringBuilder path = new StringBuilder();
        Folder current = folder;
        // Walk up the tree to build the full path
        while (current != null) {
            path.insert(0, current.getName() + "/");
            current = current.getParent() != null
                    ? folderMap.get(current.getParent().getId())
                    : null;
        }
        return path.toString();
    }
}
