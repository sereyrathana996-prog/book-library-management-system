
package com.library.management.controller;

import com.library.management.service.BorrowingService;
import com.library.management.dto.request.BorrowingRequest;
import com.library.management.dto.response.BorrowingResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/borrowings")
@CrossOrigin(origins = "*")
public class BorrowingController {

    private final BorrowingService borrowingService;

    public BorrowingController(BorrowingService borrowingService) {
        this.borrowingService = borrowingService;
    }

    // Create borrowing
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<BorrowingResponse> createBorrowing(
            @RequestBody BorrowingRequest request) {

        BorrowingResponse response =
                borrowingService.createBorrowing(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all borrowings
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<List<BorrowingResponse>> getAllBorrowings() {

        return ResponseEntity.ok(
                borrowingService.getAllBorrowings()
        );
    }

    // Get borrowing by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<BorrowingResponse> getBorrowingById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                borrowingService.getBorrowingById(id)
        );
    }

    // Get borrowings by member
    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<List<BorrowingResponse>> getBorrowingsByMember(
            @PathVariable Long memberId) {

        return ResponseEntity.ok(
                borrowingService.getBorrowingsByMember(memberId)
        );
    }

    // Get borrowings by book
    @GetMapping("/book/{bookId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<List<BorrowingResponse>> getBorrowingsByBook(
            @PathVariable Long bookId) {

        return ResponseEntity.ok(
                borrowingService.getBorrowingsByBook(bookId)
        );
    }

    // Search borrowings
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<List<BorrowingResponse>> searchBorrowings(
            @RequestParam String keyword) {

        return ResponseEntity.ok(
                borrowingService.searchBorrowings(keyword)
        );
    }

    // Filter by status
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<List<BorrowingResponse>> getBorrowingsByStatus(
            @PathVariable String status) {

        return ResponseEntity.ok(
                borrowingService.getBorrowingsByStatus(status)
        );
    }

    // Update borrowing due date
    @PutMapping("/{id}/due-date")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<BorrowingResponse> updateDueDate(
            @PathVariable Long id,
            @RequestBody BorrowingRequest request) {

        return ResponseEntity.ok(
                borrowingService.updateDueDate(id, request)
        );
    }
}
