package com.feedback.backend.feedback;

import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class FeedbackController {

    private final FeedbackRepository feedbackRepository;

    public FeedbackController(FeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    @PostMapping("/feedback")
    public ResponseEntity<Feedback> createFeedback(
            @Valid @RequestBody FeedbackRequest request) {

        Feedback feedback = new Feedback(
                request.name().trim(),
                request.email().trim(),
                request.feedback().trim()
        );

        Feedback saved = feedbackRepository.save(feedback);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/admin/feedback")
    public Page<Feedback> getFeedback(
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {
        return feedbackRepository.findAllByDeletedAtIsNull(pageable);
    }

    @PutMapping("/admin/feedback/{id}")
    public ResponseEntity<Feedback> updateFeedback(
            @PathVariable Long id,
            @Valid @RequestBody FeedbackRequest request) {

        return feedbackRepository.findById(id)
                .filter(feedback -> feedback.getDeletedAt() == null)
                .map(feedback -> {
                    feedback.update(
                            request.name().trim(),
                            request.email().trim(),
                            request.feedback().trim()
                    );
                    return ResponseEntity.ok(feedbackRepository.save(feedback));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/admin/feedback/{id}")
    public ResponseEntity<Void> deleteFeedback(@PathVariable Long id) {
        return feedbackRepository.findById(id)
                .map(feedback -> {
                    feedback.softDelete();
                    feedbackRepository.save(feedback);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
