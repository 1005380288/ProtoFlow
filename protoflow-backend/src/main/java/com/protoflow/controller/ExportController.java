package com.protoflow.controller;

import com.protoflow.service.ExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@RestController
@CrossOrigin
@RequiredArgsConstructor
public class ExportController {

    private final ExportService exportService;

    @GetMapping("/api/pages/{id}/export")
    public ResponseEntity<byte[]> exportPage(@PathVariable Long id) {
        byte[] html = exportService.exportPageHtml(id);
        String filename = exportService.getPageExportFilename(id);
        String encodedFilename = URLEncoder.encode(filename, StandardCharsets.UTF_8)
                .replace("+", "%20");

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename*=UTF-8''" + encodedFilename)
                .contentType(MediaType.TEXT_HTML)
                .body(html);
    }

    @GetMapping("/api/projects/{id}/export")
    public ResponseEntity<byte[]> exportProject(@PathVariable Long id) throws IOException {
        byte[] zip = exportService.exportProjectZip(id);
        String filename = exportService.getProjectExportFilename(id);
        String encodedFilename = URLEncoder.encode(filename, StandardCharsets.UTF_8)
                .replace("+", "%20");

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename*=UTF-8''" + encodedFilename)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(zip);
    }
}
